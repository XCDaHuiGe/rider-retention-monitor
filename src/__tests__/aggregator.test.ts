import { describe, it, expect } from 'vitest'
import { aggregateByStation, aggregateByCity } from '../services/aggregator'
import type { RiderDetail } from '../types'

function makeRider(
  id: string, station: string, city: string, region: string,
  opts: { weight?: number; isActive?: boolean; isNumerator?: boolean; riskStatus?: 'normal' | 'high' | 'super_high' } = {}
): RiderDetail {
  return {
    riderId: id,
    riderName: `骑手${id}`,
    station,
    city,
    region,
    weight: opts.weight ?? 1,
    isActive: opts.isActive ?? true,
    isNumerator: opts.isNumerator ?? true,
    riskStatus: opts.riskStatus ?? 'normal',
    fullMonthValidDays: 22,
    endMonthValidDays: 6,
    subsidyDays: 0,
    fullMonthEstimate: 22,
    endMonthEstimate: 6,
    fullMonthFault: 5,
    endMonthFault: 5,
    minFault: 5,
    isUnachievable: false,
    yesterdayResult: '标准2',
  }
}

describe('aggregateByStation', () => {

  it('正确计算基本聚合指标', () => {
    const riders = [
      makeRider('R001', '站点A', '成都', '加盟川北区域', { weight: 1, isNumerator: true }),
      makeRider('R002', '站点A', '成都', '加盟川北区域', { weight: 2, isNumerator: false }),
    ]

    const result = aggregateByStation(riders)
    const s = result.get('站点A')!

    expect(s.denominatorCount).toBe(2)       // 2个人
    expect(s.denominatorWeighted).toBe(3)     // 1+2
    expect(s.numeratorWeighted).toBe(1)       // 只有R001权重1
    expect(s.retentionRate).toBeCloseTo(1/3)
    expect(s.expectedMetCount).toBe(1)        // R001达成
  })

  it('正确计算已离职', () => {
    const riders = [
      makeRider('R001', '站点A', '成都', '加盟川北区域', { isActive: true }),
      makeRider('R002', '站点A', '成都', '加盟川北区域', { isActive: false }),
    ]
    const result = aggregateByStation(riders)
    expect(result.get('站点A')!.departedCount).toBe(1)
  })

  it('正确计算高危骑手数（高危+超级高危合并）', () => {
    const riders = [
      makeRider('R001', '站点A', '成都', '加盟川北区域', { riskStatus: 'normal' }),
      makeRider('R002', '站点A', '成都', '加盟川北区域', { riskStatus: 'high' }),
      makeRider('R003', '站点A', '成都', '加盟川北区域', { riskStatus: 'super_high' }),
    ]
    const result = aggregateByStation(riders)
    expect(result.get('站点A')!.highRiskCount).toBe(2) // R002 + R003
  })

  it('正确计算2档容错余量', () => {
    // 分子加权=1, 分母加权=3
    // tier2Margin = 1 - 3*0.97 = 1 - 2.91 = -1.91
    const riders = [
      makeRider('R001', '站点A', '成都', '加盟川北区域', { weight: 1, isNumerator: true }),
      makeRider('R002', '站点A', '成都', '加盟川北区域', { weight: 2, isNumerator: false }),
    ]
    const result = aggregateByStation(riders)
    expect(result.get('站点A')!.tier2Margin).toBeCloseTo(-1.91, 2)
  })

  it('多个站点分别聚合', () => {
    const riders = [
      makeRider('R001', '站点A', '成都', '加盟川北区域'),
      makeRider('R002', '站点B', '成都', '加盟川北区域'),
    ]
    const result = aggregateByStation(riders)
    expect(result.size).toBe(2)
    expect(result.get('站点A')!.denominatorCount).toBe(1)
    expect(result.get('站点B')!.denominatorCount).toBe(1)
  })
})

describe('calcSafetyLevel (兜底档位)', () => {

  it('留存率=100% → 1档', () => {
    const riders = [
      makeRider('R001', '站点A', '成都', '加盟川北区域', { weight: 1, isNumerator: true }),
    ]
    const result = aggregateByStation(riders)
    expect(result.get('站点A')!.safetyLevel).toBe('1档兜底')
    expect(result.get('站点A')!.safetyFactor).toBe(0.5)
  })

  it('留存率>=97% → 2档', () => {
    // 分母加权=100, 分子加权=98 → 98% >= 97%
    const riders = Array.from({ length: 100 }, (_, i) =>
      makeRider(`R${i}`, '站点A', '成都', '加盟川北区域', {
        weight: 1,
        isNumerator: i < 98,  // 98人达成
      })
    )
    const result = aggregateByStation(riders)
    expect(result.get('站点A')!.safetyLevel).toBe('2档兜底')
    expect(result.get('站点A')!.safetyFactor).toBe(0.375)
  })

  it('分子分母差<=2 → 2档', () => {
    // 分母=4, 分子=2, 留存率=50%, 但差=2, 所以2档
    const riders = Array.from({ length: 4 }, (_, i) =>
      makeRider(`R${i}`, '站点A', '成都', '加盟川北区域', {
        weight: 1,
        isNumerator: i < 2,  // 2人达成
      })
    )
    const result = aggregateByStation(riders)
    expect(result.get('站点A')!.safetyLevel).toBe('2档兜底')
  })

  it('留存率>=95% → 3档', () => {
    // 分母=100, 分子=96 → 96% >= 95%
    const riders = Array.from({ length: 100 }, (_, i) =>
      makeRider(`R${i}`, '站点A', '成都', '加盟川北区域', {
        weight: 1,
        isNumerator: i < 96,
      })
    )
    const result = aggregateByStation(riders)
    expect(result.get('站点A')!.safetyLevel).toBe('3档兜底')
    expect(result.get('站点A')!.safetyFactor).toBe(0.25)
  })

  it('不满足任何档位 → 进入强排逻辑', () => {
    // 10人，1人达成 → 留存率10%，差=9 → 不满足任何档位
    const riders = Array.from({ length: 10 }, (_, i) =>
      makeRider(`R${i}`, '站点A', '成都', '加盟川北区域', {
        weight: 1,
        isNumerator: i === 0,
      })
    )
    const result = aggregateByStation(riders)
    expect(result.get('站点A')!.safetyLevel).toBe('进入强排逻辑')
    expect(result.get('站点A')!.safetyFactor).toBeNull()
  })
})

describe('aggregateByCity', () => {

  it('正确汇总站点数据到城市', () => {
    const riders = [
      makeRider('R001', '站点A', '成都', '加盟川北区域'),
      makeRider('R002', '站点B', '成都', '加盟川北区域'),
      makeRider('R003', '站点C', '武汉', '加盟湖北区域'),
    ]
    const result = aggregateByCity(riders)

    expect(result.size).toBe(2)

    const chengdu = result.get('成都')!
    expect(chengdu.denominatorCount).toBe(2)
    expect(chengdu.stations.length).toBe(2)     // 站点A + 站点B

    const wuhan = result.get('武汉')!
    expect(wuhan.denominatorCount).toBe(1)
    expect(wuhan.stations.length).toBe(1)
  })

  it('城市级留存率按加权重新计算', () => {
    // 站点A: 分母加权=2, 分子加权=1 → 留存率=50%
    // 站点B: 分母加权=1, 分子加权=1 → 留存率=100%
    // 城市汇总: 分母加权=3, 分子加权=2 → 留存率=66.67%
    const riders = [
      makeRider('R001', '站点A', '成都', '加盟川北区域', { weight: 2, isNumerator: false }),
      makeRider('R002', '站点B', '成都', '加盟川北区域', { weight: 1, isNumerator: true }),
    ]
    const result = aggregateByCity(riders)
    const chengdu = result.get('成都')!
    expect(chengdu.retentionRate).toBeCloseTo(1/3)
  })

  it('城市聚合包含高危机聚合值', () => {
    const riders = [
      makeRider('R001', '站点A', '成都', '加盟川北区域', { riskStatus: 'high' }),
      makeRider('R002', '站点B', '成都', '加盟川北区域', { riskStatus: 'super_high' }),
      makeRider('R003', '站点C', '成都', '加盟川北区域', { riskStatus: 'normal' }),
    ]
    const result = aggregateByCity(riders)
    expect(result.get('成都')!.highRiskCount).toBe(2) // R001+R002
  })
})
