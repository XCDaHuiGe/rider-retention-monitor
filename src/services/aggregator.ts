import type { RiderDetail, StationAgg, CityAgg } from '../types'

/**
 * 兜底档位判定（产品文档 V2 第 6 节）
 *
 * | 档位 | 条件 | 兜底得分 |
 * | 1档 | 留存率 = 100% | 0.5分 |
 * | 2档 | 留存率 >= 97% 或 (分母-分子) <= 2人 | 0.375分 |
 * | 3档 | 留存率 >= 95% 或 (分母-分子) <= 3人 | 0.25分 |
 * | 不满足 | 以上均不满足 | 进入强排逻辑 |
 */
function calcSafetyLevel(
  rate: number,
  denomWeighted: number,
  numerWeighted: number
): { safetyLevel: string; safetyFactor: number | null } {
  const diff = denomWeighted - numerWeighted

  if (rate >= 1.0) {
    return { safetyLevel: '1档兜底', safetyFactor: 0.5 }
  }
  if (rate >= 0.97 || diff <= 2) {
    return { safetyLevel: '2档兜底', safetyFactor: 0.375 }
  }
  if (rate >= 0.95 || diff <= 3) {
    return { safetyLevel: '3档兜底', safetyFactor: 0.25 }
  }
  return { safetyLevel: '进入强排逻辑', safetyFactor: null }
}

/**
 * 按站点聚合（产品文档 V2 第 7 节）
 *
 * 聚合指标：
 * - 分母数：按人头计，不含权重
 * - 分母加权总数：SUM(骑手权重)
 * - 分子加权总数：SUM(达成骑手的权重)
 * - 预计有效留存率：分子加权 / 分母加权 * 100%
 * - 已离职：不在昨日在职表的骑手数
 * - 预计达标分子数：满足分子条件的骑手数（按人头）
 * - 高危骑手数：最小容错 < 3 的在职骑手数（高危+超级高危合并）
 * - 兜底级别：根据留存率查表
 * - 2档容错余量：分子加权 - 分母加权 * 0.97
 */
export function aggregateByStation(
  details: RiderDetail[]
): Map<string, StationAgg> {
  const stationMap = new Map<string, RiderDetail[]>()
  for (const d of details) {
    if (!stationMap.has(d.station)) {
      stationMap.set(d.station, [])
    }
    stationMap.get(d.station)!.push(d)
  }

  const result = new Map<string, StationAgg>()

  for (const [station, riders] of stationMap) {
    const denominatorCount = riders.length
    const denominatorWeighted = riders.reduce((sum, r) => sum + r.weight, 0)
    const numeratorWeighted = riders
      .filter(r => r.isNumerator)
      .reduce((sum, r) => sum + r.weight, 0)
    const retentionRate = denominatorWeighted > 0
      ? numeratorWeighted / denominatorWeighted
      : 0
    const departedCount = riders.filter(r => !r.isActive).length
    const expectedMetCount = riders.filter(r => r.isNumerator).length
    const highRiskCount = riders.filter(r =>
      r.riskStatus === 'high' || r.riskStatus === 'super_high'
    ).length

    const { safetyLevel, safetyFactor } = calcSafetyLevel(
      retentionRate, denominatorWeighted, numeratorWeighted
    )

    const tier2Margin = numeratorWeighted - denominatorWeighted * 0.97

    result.set(station, {
      station,
      denominatorCount,
      denominatorWeighted,
      numeratorWeighted,
      retentionRate,
      departedCount,
      expectedMetCount,
      highRiskCount,
      safetyLevel,
      safetyFactor,
      tier2Margin,
    })
  }

  return result
}

/**
 * 按城市聚合（产品文档 V2 第 8 节）
 * 在站点聚合基础上汇总到城市层级
 */
export function aggregateByCity(
  details: RiderDetail[]
): Map<string, CityAgg> {
  const stationAggs = aggregateByStation(details)
  const cityMap = new Map<string, CityAgg>()

  for (const [station, agg] of stationAggs) {
    const rider = details.find(d => d.station === station)
    if (!rider) continue
    const city = rider.city
    const region = rider.region

    if (!cityMap.has(city)) {
      cityMap.set(city, {
        city,
        region,
        denominatorCount: 0,
        departedCount: 0,
        expectedMetCount: 0,
        retentionRate: 0,
        highRiskCount: 0,
        stations: [],
      })
    }

    const cityAgg = cityMap.get(city)!
    cityAgg.denominatorCount += agg.denominatorCount
    cityAgg.departedCount += agg.departedCount
    cityAgg.expectedMetCount += agg.expectedMetCount
    cityAgg.highRiskCount += agg.highRiskCount
    cityAgg.stations.push(agg)
  }

  for (const cityAgg of cityMap.values()) {
    const denomWeighted = cityAgg.stations.reduce(
      (sum, s) => sum + s.denominatorWeighted, 0
    )
    const numerWeighted = cityAgg.stations.reduce(
      (sum, s) => sum + s.numeratorWeighted, 0
    )
    cityAgg.retentionRate = denomWeighted > 0
      ? numerWeighted / denomWeighted
      : 0
  }

  return cityMap
}
