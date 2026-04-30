<template>
  <div class="min-h-screen bg-surface">
    <TopNavBar />

    <main class="pt-[80px] pb-12 px-8 max-w-[1600px] mx-auto">
      <header class="mb-6">
        <h1 class="font-h1 text-h1 text-primary">总览 Dashboard</h1>
        <p class="font-body-sm text-body-sm text-on-surface-variant">整体留存数据概览，快速识别风险站点。</p>
      </header>

      <!-- 顶部 KPI 卡片 -->
      <section class="grid grid-cols-4 gap-6 mb-8">
        <div class="bg-white p-6 rounded shadow-card border border-[#E8E8E8]">
          <div class="text-label font-label text-on-secondary-container mb-1">总骑手数</div>
          <FlipperNumber :value="store.totalRiderCount" />
        </div>
        <div class="bg-white p-6 rounded shadow-card border border-[#E8E8E8]">
          <div class="text-label font-label text-on-secondary-container mb-1">总留存率</div>
          <FlipperNumber :value="retentionRateStr" suffix="%" />
        </div>
        <div class="bg-white p-6 rounded shadow-card border border-[#E8E8E8]">
          <div class="text-label font-label text-on-secondary-container mb-1">高危骑手数</div>
          <FlipperNumber :value="store.totalHighRiskCount" />
        </div>
        <div class="bg-white p-6 rounded shadow-card border border-[#E8E8E8]">
          <div class="text-label font-label text-on-secondary-container mb-1">已进入强排站点数</div>
          <FlipperNumber :value="store.crisisStationCount" />
        </div>
      </section>

      <!-- 强排预警区 -->
      <section class="bg-white rounded shadow-card border border-[#E8E8E8] overflow-hidden mb-6">
        <div class="p-5 border-b border-[#F0F0F0] bg-error-container/10 flex items-center gap-3">
          <span class="material-symbols-outlined text-error">warning</span>
          <h2 class="font-h2 text-h2 text-error font-bold">已进入强排逻辑 — {{ store.crisisStationCount }} 个站点</h2>
        </div>
        <a-table
          v-if="store.crisisStationCount > 0"
          :columns="crisisColumns"
          :data-source="store.crisisStations"
          :pagination="false"
          size="small"
          :scroll="{ x: 800 }"
          row-key="station"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'retentionRate'">
              <span class="font-data-md text-error font-bold">{{ (record.retentionRate * 100).toFixed(2) }}%</span>
            </template>
            <template v-else-if="column.key === 'highRiskCount'">
              <span class="font-data-md" :class="record.highRiskCount > 0 ? 'text-error font-bold' : ''">{{ record.highRiskCount }}</span>
            </template>
            <template v-else-if="column.key === 'city'">
              <span class="font-data-md text-body-sm">{{ getStationCity(record.station) }}</span>
            </template>
            <template v-else>
              <span class="font-data-md text-body-sm">{{ record[column.dataIndex] }}</span>
            </template>
          </template>
        </a-table>
        <div v-else class="p-8 text-center text-on-surface-variant">
          <span class="material-symbols-outlined text-4xl text-success block mb-2">check_circle</span>
          <p>所有站点均已满足兜底条件，暂无强排站点。</p>
        </div>
      </section>

      <!-- 临界预警区 -->
      <section class="bg-white rounded shadow-card border border-[#E8E8E8] overflow-hidden">
        <div class="p-5 border-b border-[#F0F0F0] bg-warning-container/10 flex items-center gap-3">
          <span class="material-symbols-outlined text-warning">error_outline</span>
          <h2 class="font-h2 text-h2 text-warning font-bold">临界预警 — {{ store.criticalStations.length }} 个站点</h2>
        </div>
        <a-table
          v-if="store.criticalStations.length > 0"
          :columns="crisisColumns"
          :data-source="store.criticalStations"
          :pagination="false"
          size="small"
          :scroll="{ x: 800 }"
          row-key="station"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'retentionRate'">
              <span class="font-data-md text-warning font-bold">{{ (record.retentionRate * 100).toFixed(2) }}%</span>
            </template>
            <template v-else-if="column.key === 'highRiskCount'">
              <span class="font-data-md" :class="record.highRiskCount > 0 ? 'text-error font-bold' : ''">{{ record.highRiskCount }}</span>
            </template>
            <template v-else-if="column.key === 'city'">
              <span class="font-data-md text-body-sm">{{ getStationCity(record.station) }}</span>
            </template>
            <template v-else>
              <span class="font-data-md text-body-sm">{{ record[column.dataIndex] }}</span>
            </template>
          </template>
        </a-table>
        <div v-else class="p-8 text-center text-on-surface-variant">
          <p>暂无临界站点（留存率在 95%~97% 之间）。</p>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDataStore } from '../stores/useDataStore'
import TopNavBar from '../components/TopNavBar.vue'
import FlipperNumber from '../components/FlipperNumber.vue'
import type { StationAgg } from '../types'

const store = useDataStore()

const retentionRateStr = computed(() =>
  (store.totalRetentionRate * 100).toFixed(2)
)

const crisisColumns = [
  { title: '站点名称', dataIndex: 'station', key: 'station', width: 200 },
  { title: '城市', key: 'city', width: 120 },
  { title: '分母数', dataIndex: 'denominatorCount', key: 'denominatorCount', width: 80, align: 'right' as const },
  { title: '留存率', key: 'retentionRate', width: 120, align: 'right' as const },
  { title: '高危数', key: 'highRiskCount', width: 80, align: 'right' as const },
]

function getStationCity(station: string): string {
  const detail = store.riderDetails.find(d => d.station === station)
  return detail?.city ?? '未知'
}
</script>

<style scoped>
.shadow-card { box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
</style>
