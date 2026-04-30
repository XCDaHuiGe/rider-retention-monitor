import { defineStore } from 'pinia'
import { calculateRiderDetails } from '../services/calculator'
import { aggregateByStation, aggregateByCity } from '../services/aggregator'
import type {
  DenominatorRow, DailyAchievementRow, RiderDetail,
  StationAgg, CityAgg, CalcParams
} from '../types'

/** 兜底级别排序权重（值越小越危险） */
const SAFETY_ORDER: Record<string, number> = {
  '进入强排逻辑': 0,
  '3档兜底': 1,
  '2档兜底': 2,
  '1档兜底': 3,
}

export const useDataStore = defineStore('data', {
  state: () => ({
    denominators: [] as DenominatorRow[],
    activeRiders: new Set<string>(),
    dailyAchievements: [] as DailyAchievementRow[],

    params: {
      monthEndDate: '',
      fullMonthRequired: 22,
      endMonthRequired: 6,
    } as CalcParams,

    riderDetails: [] as RiderDetail[],
    stationAggs: new Map<string, StationAgg>(),
    cityAggs: new Map<string, CityAgg>(),

    isCalculated: false,
    isCalculating: false,
    logs: [] as string[],
  }),

  getters: {
    regions(state): string[] {
      return [...new Set(state.riderDetails.map(d => d.region))].sort()
    },
    citiesByRegion:
      (state) =>
      (region?: string): string[] => {
        const cities = state.riderDetails
          .filter(d => !region || d.region === region)
          .map(d => d.city)
        return [...new Set(cities)].sort()
      },
    stationsByCity:
      (state) =>
      (city?: string): string[] => {
        const stations = state.riderDetails
          .filter(d => !city || d.city === city)
          .map(d => d.station)
        return [...new Set(stations)].sort()
      },
    cityAggList(state): CityAgg[] {
      return [...state.cityAggs.values()].sort((a, b) =>
        a.city.localeCompare(b.city)
      )
    },
    stationAggList(state): StationAgg[] {
      return [...state.stationAggs.values()].sort((a, b) =>
        a.station.localeCompare(b.station)
      )
    },

    /** 按兜底级别排序的站点列表（强排→3档→2档→1档，同级别按留存率升序） */
    sortedStationAggList(): StationAgg[] {
      return [...this.stationAggList].sort((a, b) => {
        const orderA = SAFETY_ORDER[a.safetyLevel] ?? 99
        const orderB = SAFETY_ORDER[b.safetyLevel] ?? 99
        if (orderA !== orderB) return orderA - orderB
        return a.retentionRate - b.retentionRate
      })
    },

    /** 已进入强排逻辑的站点 */
    crisisStations(): StationAgg[] {
      return this.sortedStationAggList.filter(s => s.safetyLevel === '进入强排逻辑')
    },

    /** 临界站点：留存率在 95%~97% 之间（即将触发强排） */
    criticalStations(): StationAgg[] {
      return this.sortedStationAggList.filter(s =>
        s.retentionRate >= 0.95 && s.retentionRate < 0.97
      )
    },

    /** Dashboard 总骑手数 */
    totalRiderCount(): number {
      return this.denominators.length
    },

    /** Dashboard 总留存率（按加权） */
    totalRetentionRate(): number {
      const stationList = this.stationAggList
      if (stationList.length === 0) return 0
      const totalDenomWeighted = stationList.reduce((s, st) => s + st.denominatorWeighted, 0)
      const totalNumerWeighted = stationList.reduce((s, st) => s + st.numeratorWeighted, 0)
      return totalDenomWeighted > 0 ? totalNumerWeighted / totalDenomWeighted : 0
    },

    /** Dashboard 高危骑手总数 */
    totalHighRiskCount(): number {
      return this.stationAggList.reduce((s, st) => s + st.highRiskCount, 0)
    },

    /** 已进入强排的站点数 */
    crisisStationCount(): number {
      return this.crisisStations.length
    },
  },

  actions: {
    async runCalculation() {
      this.isCalculating = true
      this.logs = []
      try {
        this.addLog('info', '开始计算骑手明细...')
        this.riderDetails = calculateRiderDetails(
          this.denominators,
          this.activeRiders,
          this.dailyAchievements,
          this.params
        )
        this.addLog('success', `骑手明细计算完毕 (${this.riderDetails.length} 条)`)

        this.addLog('info', '正在按站点聚合...')
        this.stationAggs = aggregateByStation(this.riderDetails)
        this.addLog('success', `站点聚合完毕 (${this.stationAggs.size} 个站点)`)

        this.addLog('info', '正在按城市聚合...')
        this.cityAggs = aggregateByCity(this.riderDetails)
        this.addLog('success', `城市聚合完毕 (${this.cityAggs.size} 个城市)`)

        this.isCalculated = true
        this.addLog('success', '全部计算完成！')
      } catch (e) {
        this.addLog('error', `计算出错: ${e}`)
      } finally {
        this.isCalculating = false
      }
    },

    addLog(type: 'info' | 'success' | 'warning' | 'error', msg: string) {
      const time = new Date().toLocaleTimeString()
      this.logs.push(`[${time}] [${type}] ${msg}`)
    },

    resetAll() {
      this.denominators = []
      this.activeRiders = new Set()
      this.dailyAchievements = []
      this.params = { monthEndDate: '', fullMonthRequired: 22, endMonthRequired: 6 }
      this.riderDetails = []
      this.stationAggs = new Map()
      this.cityAggs = new Map()
      this.isCalculated = false
      this.isCalculating = false
      this.logs = []
    },
  },
})
