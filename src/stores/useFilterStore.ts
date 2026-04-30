import { defineStore } from 'pinia'

export const useFilterStore = defineStore('filter', {
  state: () => ({
    cityRegion: '',
    cityName: '',
    riderRegion: '',
    riderCity: '',
    riderStation: '',
    isActive: '' as '' | '是' | '否',
    isHighRisk: '是' as '' | '是' | '否',
    isAchieved: '是' as '' | '是' | '否',
  }),

  actions: {
    resetCityFilter() {
      this.cityRegion = ''
      this.cityName = ''
    },
    resetRiderFilter() {
      this.riderRegion = ''
      this.riderCity = ''
      this.riderStation = ''
      this.isActive = ''
      this.isHighRisk = '是'
      this.isAchieved = '是'
    },
    resetAll() {
      this.resetCityFilter()
      this.resetRiderFilter()
    },
  },
})
