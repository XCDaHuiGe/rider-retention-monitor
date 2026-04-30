<template>
  <div class="min-h-screen bg-surface">
    <TopNavBar>
      <template #actions>
        <a-button
          class="flex items-center gap-2 bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
          @click="handleScreenshot"
        >
          <span class="material-symbols-outlined text-[20px]">camera</span>
          <span class="text-label">整页网页截图保存</span>
        </a-button>
      </template>
    </TopNavBar>

    <main class="pt-[80px] pb-12 px-10 max-w-[1800px] mx-auto">
      <div class="flex justify-between items-center mb-6">
        <h1 class="font-h1 text-h1 text-primary">城市维度留存风控总览</h1>
      </div>

      <!-- 截图区域开始 -->
      <div ref="screenshotRef">
        <!-- 筛选器 -->
        <section class="bg-white rounded p-6 mb-6 shadow-card border border-[#E8E8E8] flex gap-6">
          <div class="flex flex-col gap-1.5 w-80">
            <label class="font-label text-label text-on-surface-variant px-1">区域维度</label>
            <a-select
              v-model:value="filterStore.cityRegion"
              placeholder="选择区域"
              class="w-full"
              allow-clear
              @change="onRegionChange"
            >
              <a-select-option v-for="r in store.regions" :key="r" :value="r">{{ r }}</a-select-option>
            </a-select>
          </div>
          <div class="flex flex-col gap-1.5 w-80">
            <label class="font-label text-label text-on-surface-variant px-1">城市维度</label>
            <a-select
              v-model:value="filterStore.cityName"
              placeholder="选择城市"
              class="w-full"
              allow-clear
            >
              <a-select-option v-for="c in cities" :key="c" :value="c">{{ c }}</a-select-option>
            </a-select>
          </div>
        </section>

        <!-- KPI 卡片（6个） -->
        <section class="grid grid-cols-6 gap-6 mb-8">
          <div class="bg-white p-6 rounded shadow-card border border-[#E8E8E8]">
            <div class="text-label font-label text-on-secondary-container mb-1">城市名称</div>
            <FlipperNumber :value="selectedCity?.city ?? '---'" />
          </div>
          <div class="bg-white p-6 rounded shadow-card border border-[#E8E8E8]">
            <div class="text-label font-label text-on-secondary-container mb-1">分母数</div>
            <FlipperNumber :value="selectedCity?.denominatorCount ?? 0" />
          </div>
          <div class="bg-white p-6 rounded shadow-card border border-[#E8E8E8]">
            <div class="text-label font-label text-on-secondary-container mb-1">已离职</div>
            <FlipperNumber :value="selectedCity?.departedCount ?? 0" />
          </div>
          <div class="bg-white p-6 rounded shadow-card border border-[#E8E8E8]">
            <div class="text-label font-label text-on-secondary-container mb-1">预计达标分子数</div>
            <FlipperNumber :value="selectedCity?.expectedMetCount ?? 0" />
          </div>
          <div class="bg-white p-6 rounded shadow-card border border-[#E8E8E8]">
            <div class="text-label font-label text-on-secondary-container mb-1">预计有效留存率(%)</div>
            <FlipperNumber :value="retentionRateStr" suffix="%" />
          </div>
          <div class="bg-white p-6 rounded shadow-card border border-[#E8E8E8]">
            <div class="text-label font-label text-on-secondary-container mb-1">高危骑手</div>
            <FlipperNumber :value="selectedCity?.highRiskCount ?? 0" />
          </div>
        </section>

        <!-- 站点明细表格 -->
        <section class="bg-white rounded shadow-card border border-[#E8E8E8] overflow-hidden">
          <div class="p-5 border-b border-[#F0F0F0] flex justify-between items-center bg-surface-container-lowest">
            <h2 class="font-h2 text-h2 text-primary flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">analytics</span>
              站点风控明细数据
            </h2>
            <div class="flex items-center gap-4">
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-error"></span>
                <span class="text-label text-on-surface-variant">高危预警</span>
              </div>
            </div>
          </div>

          <a-table
            :columns="columns"
            :data-source="filteredStations"
            :pagination="{ pageSize: 20 }"
            size="small"
            :scroll="{ x: 1400 }"
            row-key="station"
            :row-class-name="rowClassName"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'station'">
                <span class="text-body-md font-medium">{{ record.station }}</span>
              </template>
              <template v-else-if="column.key === 'retentionRate'">
                <span class="font-data-md text-data-md text-primary font-bold">{{ retentionRateDisplay(record.retentionRate) }}</span>
              </template>
              <template v-else-if="column.key === 'safetyLevel'">
                <StatusTag :type="record.safetyLevel" />
              </template>
              <template v-else-if="column.key === 'highRiskCount'">
                <span
                  class="font-data-md text-data-md font-bold"
                  :class="record.highRiskCount > 0 ? 'text-error' : 'text-on-secondary-container'"
                >{{ record.highRiskCount }}</span>
              </template>
              <template v-else-if="column.key === 'tier2Margin'">
                <span
                  v-if="record.tier2Margin < 0"
                  class="font-data-md text-data-md text-error bg-error-container/20 flex items-center justify-end gap-1"
                >
                  <span class="material-symbols-outlined text-[16px]">arrow_downward</span>
                  {{ Math.abs(record.tier2Margin).toFixed(1) }}
                </span>
                <span v-else class="font-data-md text-data-md text-on-secondary-container">
                  {{ record.tier2Margin.toFixed(1) }}
                </span>
              </template>
              <template v-else>
                <span class="font-data-md text-data-md text-on-secondary-container text-right">{{ record[column.dataIndex] }}</span>
              </template>
            </template>
          </a-table>
        </section>
      </div>
      <!-- 截图区域结束 -->
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDataStore } from '../stores/useDataStore'
import { useFilterStore } from '../stores/useFilterStore'
import { captureElement } from '../utils/screenshot'
import TopNavBar from '../components/TopNavBar.vue'
import FlipperNumber from '../components/FlipperNumber.vue'
import StatusTag from '../components/StatusTag.vue'

const store = useDataStore()
const filterStore = useFilterStore()
const screenshotRef = ref<HTMLElement>()

const cities = computed(() => store.citiesByRegion(filterStore.cityRegion || undefined))

const selectedCity = computed(() => {
  if (!filterStore.cityName) return null
  return store.cityAggs.get(filterStore.cityName) || null
})

const retentionRateStr = computed(() => {
  if (!selectedCity.value) return '---'
  return (selectedCity.value.retentionRate * 100).toFixed(2)
})

const filteredStations = computed(() => {
  let list = store.sortedStationAggList
  if (filterStore.cityName) {
    const cityAgg = store.cityAggs.get(filterStore.cityName)
    if (cityAgg) {
      list = cityAgg.stations
    }
  }
  return list
})

function rowClassName(record: { safetyLevel: string }) {
  return record.safetyLevel === '进入强排逻辑' ? 'row-crisis' : ''
}

const columns = [
  { title: '站点名称', dataIndex: 'station', key: 'station', width: 200, fixed: 'left' },
  { title: '分母数', dataIndex: 'denominatorCount', key: 'denominatorCount', width: 100, align: 'right' as const },
  { title: '已离职', dataIndex: 'departedCount', key: 'departedCount', width: 100, align: 'right' as const },
  { title: '预计达标分子数', dataIndex: 'expectedMetCount', key: 'expectedMetCount', width: 130, align: 'right' as const },
  { title: '预计有效留存率(%)', key: 'retentionRate', width: 160, align: 'right' as const },
  { title: '兜底级别', key: 'safetyLevel', width: 120, align: 'center' as const },
  { title: '高危骑手', key: 'highRiskCount', width: 100, align: 'right' as const },
  { title: '2档容错余量', key: 'tier2Margin', width: 140, align: 'right' as const },
]

function retentionRateDisplay(rate: number) {
  return `${(rate * 100).toFixed(2)}%`
}

function onRegionChange() {
  filterStore.cityName = ''
}

async function handleScreenshot() {
  if (screenshotRef.value) {
    await captureElement(screenshotRef.value, '城市维度留存风控总览')
  }
}
</script>

<style scoped>
.shadow-card { box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
:deep(.row-crisis) { background-color: #fff2f0 !important; }
:deep(.row-crisis:hover) { background-color: #ffd8d2 !important; }
:deep(.row-crisis td) { background-color: transparent !important; }
</style>
