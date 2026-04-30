import { describe, it, expect } from 'vitest'
import { calculateRiderDetails } from '../services/calculator'
import type { DenominatorRow, DailyAchievementRow, CalcParams } from '../types'

/**
 * 测试基准日期：2026-04-30
 * 昨日 = 2026-04-29
 * totalDaysInMonth = 30, subsidyDaysValue = 2
 * isPastMonthEnd = true, daysSinceMonthEnd = 14
 */
const params: CalcParams = {
  monthEndDate: '20260416',
  fullMonthRequired: 22,
  endMonthRequired: 6,
}

function makeDenom(riderId: string, city = '成都', weight = 1): DenominatorRow {
  return { riderId, riderName: `骑手${riderId}`, station: `${city}A站`, city, weight }
}

function makeDaily(days: number[], riderId = 'R001'): DailyAchievementRow[] {
  return days.map(d => ({
    date: `202604${String(d).padStart(2, '0')}`,
    riderId,
    achievementStandard: '服务质量达标等级标准2',
  }))
}

describe('calculateRiderDetails', () => {

  // ============ 基础计算 ============
  it('正确标记在职状态', () => {
    const r = calculateRiderDetails(
      [makeDenom('R001'), makeDenom('R002')],
      new Set(['R001']), [], params
    )
    expect(r.find(x => x.riderId === 'R001')!.isActive).toBe(true)
    expect(r.find(x => x.riderId === 'R002')!.isActive).toBe(false)
  })

  it('排除无效达成标准', () => {
    const daily: DailyAchievementRow[] = [
      { date: '20260401', riderId: 'R001', achievementStandard: '服务质量达标等级标准1' },
      { date: '20260402', riderId: 'R001', achievementStandard: '服务质量达标等级标准2' },
      { date: '20260403', riderId: 'R001', achievementStandard: '未达有效骑手标准' },
      { date: '20260404', riderId: 'R001', achievementStandard: '服务质量达标等级标准3' },
    ]
    const r = calculateRiderDetails([makeDenom('R001')], new Set(['R001']), daily, params)
    expect(r[0].fullMonthValidDays).toBe(2)
  })

  it('缺失数据默认天数0', () => {
    const r = calculateRiderDetails([makeDenom('R001')], new Set(), [], params)
    expect(r[0].fullMonthValidDays).toBe(0)
    expect(r[0].endMonthValidDays).toBe(0)
  })

  it('有效天数上限31', () => {
    const daily = Array.from({ length: 33 }, (_, i) => ({
      date: `202604${String(i + 1).padStart(2, '0')}`,
      riderId: 'R001',
      achievementStandard: '服务质量达标等级标准2',
    }))
    const r = calculateRiderDetails([makeDenom('R001')], new Set(['R001']), daily, params)
    expect(r[0].fullMonthValidDays).toBe(31)
  })

  it('补贴天数：在职>0，离职=0', () => {
    const r = calculateRiderDetails(
      [makeDenom('R001'), makeDenom('R002')],
      new Set(['R001']), [], params
    )
    expect(r.find(x => x.riderId === 'R001')!.subsidyDays).toBeGreaterThan(0)
    expect(r.find(x => x.riderId === 'R002')!.subsidyDays).toBe(0)
  })

  // ============ 分子判定 ============
  it('在职骑手满足条件A+B → 分子', () => {
    const daily = makeDaily([...Array(22).keys()].map(i => i + 1))
      .concat(Array.from({ length: 8 }, (_, i) => ({
        date: `202604${String(16 + i).padStart(2, '0')}`,
        riderId: 'R001',
        achievementStandard: '服务质量达标等级标准2',
      })))
    const r = calculateRiderDetails([makeDenom('R001')], new Set(['R001']), daily, params)
    expect(r[0].isNumerator).toBe(true)
  })

  it('不满足条件A → 非分子', () => {
    const r = calculateRiderDetails(
      [makeDenom('R001')], new Set(['R001']), makeDaily([1, 2, 3, 4, 5]), params
    )
    expect(r[0].isNumerator).toBe(false)
  })

  it('离职骑手也可判定为分子', () => {
    const daily = makeDaily([...Array(24).keys()].map(i => i + 1))
    const r = calculateRiderDetails([makeDenom('R001')], new Set(), daily, params)
    expect(r[0].isNumerator).toBe(true)
  })

  // ============ 高危判定 ============
  it('在职+minFault=0 → 超级高危', () => {
    // fullMonthFault = (30-22) - (29-21) = 8-8 = 0 → minFault=0
    const daily = makeDaily([...Array(21).keys()].map(i => i + 1))
    const r = calculateRiderDetails([makeDenom('R001')], new Set(['R001']), daily, params)
    expect(r[0].riskStatus).toBe('super_high')
  })

  it('在职+minFault=1 → 高危', () => {
    const daily = makeDaily([...Array(22).keys()].map(i => i + 1))
    const r = calculateRiderDetails([makeDenom('R001')], new Set(['R001']), daily, params)
    expect(r[0].riskStatus).toBe('high')
  })

  it('在职+minFault>=3 → 正常', () => {
    const daily = makeDaily([...Array(25).keys()].map(i => i + 1))
    const r = calculateRiderDetails([makeDenom('R001')], new Set(['R001']), daily, params)
    expect(r[0].riskStatus).toBe('normal')
  })

  it('离职不判定高危', () => {
    const r = calculateRiderDetails([makeDenom('R001')], new Set(), [], params)
    expect(r[0].riskStatus).toBe('normal')
  })

  // ============ 无法达成 ============
  it('离职+不达标 → 无法达成', () => {
    const r = calculateRiderDetails([makeDenom('R001')], new Set(), [], params)
    expect(r[0].isUnachievable).toBe(true)
  })

  it('离职+达标 → 非无法达成', () => {
    const daily = makeDaily([...Array(24).keys()].map(i => i + 1))
    const r = calculateRiderDetails([makeDenom('R001')], new Set(), daily, params)
    expect(r[0].isUnachievable).toBe(false)
  })

  it('在职不判定无法达成', () => {
    const r = calculateRiderDetails([makeDenom('R001')], new Set(['R001']), [], params)
    expect(r[0].isUnachievable).toBe(false)
  })

  // ============ 昨日达成结果 ============
  it('提取昨日达成标准', () => {
    const daily = [{ date: '20260429', riderId: 'R001', achievementStandard: '服务质量达标等级标准3' }]
    const r = calculateRiderDetails([makeDenom('R001')], new Set(['R001']), daily, params)
    expect(r[0].yesterdayResult).toBe('服务质量达标等级标准3')
  })

  it('昨日无记录显示"无记录"', () => {
    const r = calculateRiderDetails([makeDenom('R001')], new Set(['R001']), [], params)
    expect(r[0].yesterdayResult).toBe('无记录')
  })

  // ============ 城市-区域映射 ============
  it('成都映射到加盟川北区域', () => {
    const r = calculateRiderDetails([makeDenom('R001', '成都')], new Set(), [], params)
    expect(r[0].region).toBe('加盟川北区域')
  })

  it('宜昌映射到加盟湖北区域', () => {
    const r = calculateRiderDetails([makeDenom('R001', '宜昌')], new Set(), [], params)
    expect(r[0].region).toBe('加盟湖北区域')
  })

  // ============ 混合场景 ============
  it('多骑手混合场景', () => {
    const r = calculateRiderDetails(
      [makeDenom('R001', '成都', 1), makeDenom('R002', '成都', 2), makeDenom('R003', '武汉', 1)],
      new Set(['R001', 'R003']), [], params
    )
    expect(r.find(x => x.riderId === 'R001')!.isActive).toBe(true)
    // fullMonthFault = (30-22) - (29-0) = -21 → minFault<3 → high
    expect(r.find(x => x.riderId === 'R001')!.riskStatus).toBe('high')
    expect(r.find(x => x.riderId === 'R002')!.isActive).toBe(false)
    expect(r.find(x => x.riderId === 'R002')!.isUnachievable).toBe(true)
    expect(r.find(x => x.riderId === 'R003')!.isActive).toBe(true)
    expect(r.find(x => x.riderId === 'R003')!.region).toBe('加盟湖北区域')
  })
})
