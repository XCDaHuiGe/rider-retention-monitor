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
        <a-button
          class="flex items-center gap-2 bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
          @click="handleExport"
        >
          <span class="material-symbols-outlined text-[20px]">download</span>
          <span class="text-label">导出数据</span>
        </a-button>
      </template>
    </TopNavBar>

    <main class="pt-[80px] pb-12 px-6 max-w-[1920px] mx-auto">
      <div class="flex items-center justify-between py-1 mb-4">
        <h1 class="font-h1 text-h1 text-on-surface">站点骑手数据明细</h1>
        <div class="text-body-sm text-outline flex items-center gap-2">
          <span class="material-symbols-outlined text-[16px]">update</span>
          共找到 {{ filteredDetails.length }} 条骑手数据
        </div>
      </div>

      <!-- 截图区域开始 -->
      <div ref="screenshotRef">
        <!-- 筛选器 -->
        <section class="bg-surface-container-lowest border border-outline-variant p-4 shadow-sm rounded-lg mb-4">
          <div class="grid grid-cols-6 gap-4 items-end">
            <div class="space-y-2">
              <label class="font-label text-label text-on-surface-variant">区域</label>
              <a-select v-model:value="filterStore.riderRegion" placeholder="选择区域" class="w-full" allow-clear @change="onRegionChange">
                <a-select-option v-for="r in store.regions" :key="r" :value="r">{{ r }}</a-select-option>
              </a-select>
            </div>
            <div class="space-y-2">
              <label class="font-label text-label text-on-surface-variant">城市</label>
              <a-select v-model:value="filterStore.riderCity" placeholder="选择城市" class="w-full" allow-clear @change="onCityChange">
                <a-select-option v-for="c in riderCities" :key="c" :value="c">{{ c }}</a-select-option>
              </a-select>
            </div>
            <div class="space-y-2">
              <label class="font-label text-label text-on-surface-variant">站点</label>
              <a-select v-model:value="filterStore.riderStation" placeholder="选择站点" class="w-full" allow-clear>
                <a-select-option v-for="s in riderStations" :key="s" :value="s">{{ s }}</a-select-option>
              </a-select>
            </div>
            <div class="space-y-2">
              <label class="font-label text-label text-on-surface-variant">是否在职</label>
              <a-select v-model:value="filterStore.isActive" placeholder="全部" class="w-full" allow-clear>
                <a-select-option value="是">在职</a-select-option>
                <a-select-option value="否">离职</a-select-option>
              </a-select>
            </div>
            <div class="space-y-2">
              <label class="font-label text-label text-on-surface-variant">是否高危</label>
              <a-select v-model:value="filterStore.isHighRisk" placeholder="全部" class="w-full" allow-clear>
                <a-select-option value="是">高危</a-select-option>
                <a-select-option value="否">正常</a-select-option>
              </a-select>
            </div>
            <div class="space-y-2">
              <label class="font-label text-label text-on-surface-variant">预计达成</label>
              <a-select v-model:value="filterStore.isAchieved" placeholder="全部" class="w-full" allow-clear>
                <a-select-option value="是">达成</a-select-option>
                <a-select-option value="否">未达成</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="mt-4 flex justify-end gap-3">
            <a-button @click="handleReset">重置</a-button>
          </div>
        </section>

        <!-- 表格 -->
        <section class="bg-surface-container-lowest border border-outline-variant shadow-sm rounded-lg overflow-hidden">
          <a-table
            :columns="columns"
            :data-source="filteredDetails"
            :pagination="pagination"
            size="small"
            :scroll="{ x: 1500 }"
            row-key="riderId"
            @change="handleTableChange"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'riderId'">
                <span class="font-data-md text-body-sm text-on-surface">{{ record.riderId }}</span>
              </template>
              <template v-else-if="column.key === 'minFault'">
                <span
                  class="font-data-md px-1 py-0 rounded text-[11px]"
                  :class="faultClass(record.minFault)"
                >{{ record.minFault }}</span>
              </template>
              <template v-else-if="column.key === 'isNumerator'">
                <StatusTag :type="record.isNumerator ? '达成' : '无法达成'" />
              </template>
              <template v-else-if="column.key === 'riskStatus'">
                <StatusTag :type="riskStatusDisplay(record.riskStatus)" />
              </template>
              <template v-else-if="column.key === 'yesterdayResult'">
                <span class="text-body-sm text-on-surface">{{ record.yesterdayResult }}</span>
              </template>
              <template v-else-if="column.key === 'isActive'">
                <span class="material-symbols-outlined text-[16px]" :class="record.isActive ? 'text-emerald-500' : 'text-gray-400'">
                  {{ record.isActive ? 'check_circle' : 'cancel' }}
                </span>
              </template>
              <template v-else>
                <span class="text-body-sm text-on-surface">{{ record[column.dataIndex] }}</span>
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
import { computed, ref, watch } from 'vue'
import { useDataStore } from '../stores/useDataStore'
import { useFilterStore } from '../stores/useFilterStore'
import { captureElement } from '../utils/screenshot'
import { exportToXlsx } from '../utils/export'
import TopNavBar from '../components/TopNavBar.vue'
import StatusTag from '../components/StatusTag.vue'
import type { RiderDetail } from '../types'

const store = useDataStore()
const filterStore = useFilterStore()
const screenshotRef = ref<HTMLElement>()
const currentPage = ref(1)
const pageSize = ref(100)

const pagination = computed(() => ({
  current: currentPage.value,
  pageSize: pageSize.value,
  total: filteredDetails.value.length,
  showSizeChanger: true,
  pageSizeOptions: ['50', '100', '200'],
  showTotal: (total: number) => `共 ${total} 条`,
}))

const riderCities = computed(() => store.citiesByRegion(filterStore.riderRegion || undefined))
const riderStations = computed(() => store.stationsByCity(filterStore.riderCity || undefined))

const filteredDetails = computed(() => {
  let data = store.riderDetails
  if (filterStore.riderRegion) data = data.filter(d => d.region === filterStore.riderRegion)
  if (filterStore.riderCity) data = data.filter(d => d.city === filterStore.riderCity)
  if (filterStore.riderStation) data = data.filter(d => d.station === filterStore.riderStation)
  if (filterStore.isActive === '是') data = data.filter(d => d.isActive)
  if (filterStore.isActive === '否') data = data.filter(d => !d.isActive)
  if (filterStore.isHighRisk === '是') {
    data = data.filter(d => d.riskStatus === 'high' || d.riskStatus === 'super_high')
    // 高危筛选时按最小容错升序排列（最危险排最前）
    data = [...data].sort((a, b) => a.minFault - b.minFault)
  }
  if (filterStore.isHighRisk === '否') data = data.filter(d => d.riskStatus === 'normal')
  if (filterStore.isAchieved === '是') data = data.filter(d => d.isNumerator)
  if (filterStore.isAchieved === '否') data = data.filter(d => !d.isNumerator)
  return data
})

// 筛选变化时重置分页
watch([() => filterStore.riderRegion, () => filterStore.riderCity, () => filterStore.riderStation, () => filterStore.isActive, () => filterStore.isHighRisk, () => filterStore.isAchieved], () => {
  currentPage.value = 1
})

const columns = [
  { title: '骑手ID', dataIndex: 'riderId', key: 'riderId', width: 100, fixed: 'left' },
  { title: '骑手姓名', dataIndex: 'riderName', key: 'riderName', width: 80 },
  { title: '归属站点', dataIndex: 'station', key: 'station', width: 200 },
  { title: '城市', dataIndex: 'city', key: 'city', width: 80 },
  { title: '区域', dataIndex: 'region', key: 'region', width: 120 },
  { title: '权重', dataIndex: 'weight', key: 'weight', width: 40, align: 'center' as const },
  { title: '在职状态', key: 'isActive', width: 80, align: 'center' as const },
  { title: '全月有效天数', dataIndex: 'fullMonthValidDays', key: 'fullMonthValidDays', width: 120, align: 'right' as const },
  { title: '月末有效天数', dataIndex: 'endMonthValidDays', key: 'endMonthValidDays', width: 120, align: 'right' as const },
  { title: '最小容错', key: 'minFault', width: 80, align: 'center' as const },
  { title: '预计达成结果', key: 'isNumerator', width: 100, align: 'center' as const },
  { title: '是否高危', key: 'riskStatus', width: 80, align: 'center' as const },
  { title: '昨日达成结果', key: 'yesterdayResult', width: 150 },
]

function faultClass(fault: number) {
  if (fault <= 0) return 'bg-error text-white'
  if (fault < 3) return 'bg-error-container text-error'
  return 'bg-surface-container-high text-on-surface-variant'
}

function riskStatusDisplay(status: string): string {
  switch (status) {
    case 'super_high': return '超级高危'
    case 'high': return '高危'
    default: return '正常'
  }
}

function onRegionChange() {
  filterStore.riderCity = ''
  filterStore.riderStation = ''
}

function onCityChange() {
  filterStore.riderStation = ''
}

function handleReset() {
  filterStore.resetRiderFilter()
}

function handleTableChange(pag: { current?: number; pageSize?: number }) {
  currentPage.value = pag.current || 1
  pageSize.value = pag.pageSize || 100
}

async function handleScreenshot() {
  if (screenshotRef.value) {
    await captureElement(screenshotRef.value, '站点骑手数据明细')
  }
}

function handleExport() {
  const data = filteredDetails.value.map(r => ({
    '骑手ID': r.riderId,
    '骑手姓名': r.riderName,
    '归属站点': r.station,
    '城市': r.city,
    '区域': r.region,
    '权重': r.weight,
    '全月有效天数': r.fullMonthValidDays,
    '月末有效天数': r.endMonthValidDays,
    '最小容错': r.minFault,
    '预计达成结果': r.isNumerator ? '达成' : '未达成',
    '是否高危': r.riskStatus === 'normal' ? '正常' : r.riskStatus === 'super_high' ? '超级高危' : '高危',
    '是否在职': r.isActive ? '在职' : '离职',
    '昨日达成结果': r.yesterdayResult,
  }))
  exportToXlsx(data, '骑手明细')
}
</script>
