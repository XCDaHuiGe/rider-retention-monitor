import { getRegionByCity } from '../config/regionCity'
import { getYesterday, getTotalDaysInMonth, parseDate, formatDate } from '../utils/date'
import type { DenominatorRow, DailyAchievementRow, RiderDetail, CalcParams, RiskStatus } from '../types'

/** 需要排除的达成标准（不计入有效天数） */
const EXCLUDED_STANDARDS = ['服务质量达标等级标准1', '未达有效骑手标准']

/**
 * 核心计算引擎入口
 *
 * 输入：分母名单 + 在职集合 + 达成明细 + 计算参数
 * 输出：单骑手明细数组
 *
 * 计算流程（对应产品文档 V2 第 4-5 节）：
 *   1. 预处理每日达成数据，按骑手ID聚合全月/月末有效天数
 *   2. 预处理昨日达成数据，提取每个骑手昨日的达成标准
 *   3. 计算时间相关常量
 *   4. 逐骑手计算明细字段
 *   5. 分子判定（条件A + 条件B）
 *   6. 高危状态判定（仅在职）
 *   7. 无法达成判定（仅离职）
 */
export function calculateRiderDetails(
  denominators: DenominatorRow[],
  activeRiders: Set<string>,
  dailyData: DailyAchievementRow[],
  params: CalcParams
): RiderDetail[] {

  // ============================================================
  // Step 1: 预处理每日达成数据，按骑手ID分组统计
  // ============================================================
  const riderDailyMap = new Map<string, { fullDays: number; endDays: number }>()

  for (const row of dailyData) {
    if (EXCLUDED_STANDARDS.includes(row.achievementStandard)) continue

    const riderId = row.riderId
    if (!riderDailyMap.has(riderId)) {
      riderDailyMap.set(riderId, { fullDays: 0, endDays: 0 })
    }
    const stats = riderDailyMap.get(riderId)!
    stats.fullDays += 1

    const rowDate = parseDate(row.date)
    if (rowDate && formatDate(rowDate) >= params.monthEndDate) {
      stats.endDays += 1
    }
  }

  // ============================================================
  // Step 2: 预处理昨日达成数据
  // ============================================================
  const yesterday = getYesterday()
  const yesterdayStr = formatDate(yesterday)
  const yesterdayResultMap = new Map<string, string>()

  for (const row of dailyData) {
    const rowDate = parseDate(row.date)
    if (rowDate && formatDate(rowDate) === yesterdayStr) {
      yesterdayResultMap.set(row.riderId, row.achievementStandard)
    }
  }

  // ============================================================
  // Step 3: 计算时间相关常量
  // ============================================================
  const yesterdayDayOfMonth = yesterday.getDate()
  const monthStartDay = parseInt(params.monthEndDate.slice(6, 8), 10)
  const totalDaysInMonth = getTotalDaysInMonth(yesterday)

  // 是否已进入月末考核区间
  const isPastMonthEnd = yesterdayDayOfMonth >= monthStartDay
  // 进入月末考核区间后的已过天数
  const daysSinceMonthEnd = isPastMonthEnd
    ? yesterdayDayOfMonth - monthStartDay + 1
    : 0

  // 补贴天数：[昨日, 月末] 的自然日总数
  const lastDayOfMonth = getTotalDaysInMonth(yesterday)
  const subsidyDaysValue = lastDayOfMonth - yesterdayDayOfMonth + 1

  // ============================================================
  // Step 4: 逐骑手计算明细
  // ============================================================
  const results: RiderDetail[] = []

  for (const denom of denominators) {
    const riderId = denom.riderId
    const isActive = activeRiders.has(riderId)
    const dailyStats = riderDailyMap.get(riderId) || { fullDays: 0, endDays: 0 }

    // 全月有效天数（上限 31 天）
    const fullMonthValidDays = Math.min(dailyStats.fullDays, 31)
    // 月末有效天数（上限 31 天）
    const endMonthValidDays = Math.min(dailyStats.endDays, 31)

    // 补贴天数：在职骑手按区间天数计算，离职骑手为 0
    const subsidyDays = isActive ? subsidyDaysValue : 0

    // 全月预计达成天数 = 已达成 + 补贴
    const fullMonthEstimate = fullMonthValidDays + subsidyDays
    // 月末预计达成天数 = 月末已达成 + 补贴
    const endMonthEstimate = endMonthValidDays + subsidyDays

    // ---------- 容错天数计算 ----------
    // 全月容错 = 全月容错范围 - 全月未达成天数
    //   容错范围 = 全月总天数 - 全月要求天数
    //   未达成天数 = 截止昨日的总天数 - 已达成天数
    const fullMonthFaultRange = totalDaysInMonth - params.fullMonthRequired
    const fullMonthUndone = yesterdayDayOfMonth - fullMonthValidDays
    const fullMonthFault = fullMonthFaultRange - fullMonthUndone

    // 月末容错
    let endMonthFault: number
    if (!isPastMonthEnd) {
      // 还没到月末考核日期，容错取最大值 = 全月总天数
      endMonthFault = totalDaysInMonth
    } else {
      // 月末容错范围 = 全月总天数 - 月末已过天数
      // 月末未达成天数 = 月末已过天数 - 月末已达成天数
      const endFaultRange = totalDaysInMonth - daysSinceMonthEnd
      const endUndone = daysSinceMonthEnd - endMonthValidDays
      endMonthFault = endFaultRange - endUndone
    }

    // 最小容错：进入月末则取全月/月末容错中较小值，否则取全月容错
    const minFault = isPastMonthEnd
      ? Math.min(fullMonthFault, endMonthFault)
      : fullMonthFault

    // ============================================================
    // Step 5: 分子判定（预估达成）
    // ============================================================
    // 条件A：全月预计达成天数 >= 全月要求天数
    const conditionA = fullMonthEstimate >= params.fullMonthRequired
    // 条件B：未进入月末区间则默认达成，否则月末预计 >= 月末要求
    const conditionB = !isPastMonthEnd
      ? true
      : endMonthEstimate >= params.endMonthRequired
    const isNumerator = conditionA && conditionB

    // ============================================================
    // Step 6: 高危状态判定（仅在职骑手）
    // ============================================================
    let riskStatus: RiskStatus = 'normal'
    if (isActive) {
      // 超级高危：最小容错 = 0
      if (minFault === 0) riskStatus = 'super_high'
      // 高危：最小容错 < 3
      else if (minFault < 3) riskStatus = 'high'
    }

    // ============================================================
    // Step 7: 无法达成判定（仅离职且分子判定为否）
    // ============================================================
    const isUnachievable = !isActive && !isNumerator

    // 昨日达成结果
    const yesterdayResult = yesterdayResultMap.get(riderId) || '无记录'

    results.push({
      riderId,
      riderName: denom.riderName,
      station: denom.station,
      city: denom.city,
      region: getRegionByCity(denom.city),
      weight: denom.weight,
      isActive,
      fullMonthValidDays,
      endMonthValidDays,
      subsidyDays,
      fullMonthEstimate,
      endMonthEstimate,
      fullMonthFault,
      endMonthFault,
      minFault,
      isNumerator,
      riskStatus,
      isUnachievable,
      yesterdayResult,
    })
  }

  return results
}
