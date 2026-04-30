/** 原始数据：分母名单表行 */
export interface DenominatorRow {
  riderId: string       // 骑手ID
  riderName: string     // 骑手姓名
  station: string       // 站点
  city: string          // 城市
  weight: number        // 权重 (1 | 2)
}

/** 原始数据：昨日在职表行 */
export interface ActiveRiderRow {
  riderId: string       // 骑手ID
}

/** 原始数据：每日骑手达成行 */
export interface DailyAchievementRow {
  date: string | Date   // 时间
  riderId: string       // 骑手ID
  achievementStandard: string  // 骑手当日达成标准
}

/** 全局输入参数 */
export interface CalcParams {
  monthEndDate: string      // 月末开始日期 YYYYMMDD
  fullMonthRequired: number // 全月达成天数要求
  endMonthRequired: number  // 月末达成天数要求
}

/** 高危状态（仅在职骑手） */
export type RiskStatus = 'normal' | 'high' | 'super_high'

/** 计算结果：单骑手明细 */
export interface RiderDetail {
  riderId: string
  riderName: string
  station: string
  city: string
  region: string               // 区域（由城市映射）
  weight: number
  isActive: boolean            // 是否在职
  fullMonthValidDays: number   // 全月有效天数
  endMonthValidDays: number    // 月末有效天数
  subsidyDays: number          // 补贴天数
  fullMonthEstimate: number    // 全月预计达成天数
  endMonthEstimate: number     // 月末预计达成天数
  fullMonthFault: number       // 全月容错
  endMonthFault: number        // 月末容错
  minFault: number             // 最小容错
  isNumerator: boolean         // 是否分子（预估达成）
  riskStatus: RiskStatus       // 高危状态
  isUnachievable: boolean      // 是否无法达成
  yesterdayResult: string      // 昨日达成结果
}

/** 站点聚合结果 */
export interface StationAgg {
  station: string
  denominatorCount: number      // 分母数（人头）
  denominatorWeighted: number   // 分母加权总数
  numeratorWeighted: number     // 分子加权总数
  retentionRate: number         // 预计有效留存率
  departedCount: number         // 已离职
  expectedMetCount: number      // 预计达标分子数
  highRiskCount: number         // 高危骑手数（高危+超级高危）
  safetyLevel: string           // 兜底级别
  safetyFactor: number | null   // 兜底系数
  tier2Margin: number           // 2档容错余量
}

/** 城市聚合结果 */
export interface CityAgg {
  city: string
  region: string
  denominatorCount: number
  departedCount: number
  expectedMetCount: number
  retentionRate: number
  highRiskCount: number
  stations: StationAgg[]
}
