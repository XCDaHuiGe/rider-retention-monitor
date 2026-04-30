<template>
  <div class="min-h-screen bg-surface">
    <TopNavBar />

    <main class="pt-[80px] pb-12 px-6 max-w-[1440px] mx-auto">
      <header class="mb-8">
        <h1 class="font-h1 text-h1 text-on-surface mb-1">有效留存骑手监控 — 数据导入页</h1>
        <p class="font-body-sm text-body-sm text-on-surface-variant">请按照标准模板上传必要的运营数据以开始计算任务。</p>
      </header>

      <!-- 文件上传区 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-surface-container-lowest border border-outline-variant p-6 rounded shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-h2 text-body-md font-bold text-primary">分母名单上传</h3>
            <span class="material-symbols-outlined text-outline">description</span>
          </div>
          <FileUploader
            v-model="denominatorFile"
            label=""
            :is-folder="false"
            icon="description"
            hint="点击或拖拽文件至此"
            :error="errors.denominator"
            @update:model-value="onDenominatorChange"
          />
        </div>

        <div class="bg-surface-container-lowest border border-outline-variant p-6 rounded shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-h2 text-body-md font-bold text-primary">昨日骑手上传</h3>
            <span class="material-symbols-outlined text-outline">groups</span>
          </div>
          <FileUploader
            v-model="activeRiderFile"
            label=""
            :is-folder="false"
            icon="groups"
            hint="点击或拖拽文件至此"
            :error="errors.activeRider"
            @update:model-value="onActiveRiderChange"
          />
        </div>

        <div class="bg-surface-container-lowest border border-outline-variant p-6 rounded shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-h2 text-body-md font-bold text-primary">薪动力达成明细</h3>
            <span class="material-symbols-outlined text-outline">payments</span>
          </div>
          <FileUploader
            v-model="achievementFiles"
            label=""
            :is-folder="true"
            icon="data_table"
            hint="点击或拖拽文件夹至此"
            :error="errors.achievement"
            @update:model-value="onAchievementChange"
          />
        </div>
      </div>

      <!-- 计算参数配置 -->
      <div class="bg-surface-container-lowest border border-outline-variant p-6 rounded shadow-sm mb-8">
        <div class="flex items-center gap-2 mb-6 border-b border-surface-container-high pb-3">
          <span class="material-symbols-outlined text-primary">settings</span>
          <h3 class="font-h2 text-h2 text-on-surface">计算参数配置</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="flex flex-col gap-2">
            <label class="font-label text-label text-on-surface-variant flex items-center gap-1">
              月末日期
              <span class="material-symbols-outlined text-[14px]" title="统计截止日期">info</span>
            </label>
            <a-date-picker
              v-model:value="params.monthEndDate"
              class="w-full"
              placeholder="选择月末开始日期"
              format="YYYY-MM-DD"
              value-format="YYYYMMDD"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="font-label text-label text-on-surface-variant flex items-center gap-1">
              全月要求 (天)
              <span class="material-symbols-outlined text-[14px]" title="全月活跃天数达标阈值">info</span>
            </label>
            <a-input-number
              v-model:value="params.fullMonthRequired"
              class="w-full"
              placeholder="输入整数"
              :min="1"
              :max="31"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="font-label text-label text-on-surface-variant flex items-center gap-1">
              月末要求 (天)
              <span class="material-symbols-outlined text-[14px]" title="月末冲刺活跃天数达标阈值">info</span>
            </label>
            <a-input-number
              v-model:value="params.endMonthRequired"
              class="w-full"
              placeholder="输入整数"
              :min="1"
              :max="31"
            />
          </div>
        </div>
      </div>

      <!-- 操作与日志 -->
      <div class="flex flex-col gap-6">
        <a-button
          type="primary"
          size="large"
          block
          :loading="store.isCalculating"
          class="bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          @click="handleCalc"
        >
          <span class="material-symbols-outlined">play_arrow</span>
          <span>开始执行计算任务</span>
        </a-button>

        <LogTerminal :logs="store.logs" :is-calculating="store.isCalculating" />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { parseDenominatorFile, parseActiveRiderFile, parseDailyAchievementFiles } from '../services/fileParser'
import { useDataStore } from '../stores/useDataStore'
import TopNavBar from '../components/TopNavBar.vue'
import FileUploader from '../components/FileUploader.vue'
import LogTerminal from '../components/LogTerminal.vue'
import type { CalcParams } from '../types'

const router = useRouter()
const store = useDataStore()

const denominatorFile = ref<File | null>(null)
const activeRiderFile = ref<File | null>(null)
const achievementFiles = ref<File[] | null>(null)

const params = reactive<CalcParams>({
  monthEndDate: '',
  fullMonthRequired: 22,
  endMonthRequired: 6,
})

const errors = reactive({
  denominator: '',
  activeRider: '',
  achievement: '',
})

watch(() => store.isCalculated, (val) => {
  if (val) {
    router.push('/city-overview')
  }
})

function onDenominatorChange(file: File | File[] | null) {
  denominatorFile.value = file as File | null
  errors.denominator = ''
}

function onActiveRiderChange(file: File | File[] | null) {
  activeRiderFile.value = file as File | null
  errors.activeRider = ''
}

function onAchievementChange(file: File | File[] | null) {
  achievementFiles.value = file as File[] | null
  errors.achievement = ''
}

function validate(): boolean {
  let valid = true
  if (!denominatorFile.value) {
    errors.denominator = '请上传分母名单表'
    valid = false
  }
  if (!activeRiderFile.value) {
    errors.activeRider = '请上传昨日骑手表'
    valid = false
  }
  if (!achievementFiles.value || achievementFiles.value.length === 0) {
    errors.achievement = '请上传薪动力达成明细文件夹'
    valid = false
  }
  if (!params.monthEndDate) {
    message.error('请选择月末日期')
    valid = false
  }
  return valid
}

async function handleCalc() {
  if (!validate()) return

  store.params = { ...params }
  store.denominators = []
  store.activeRiders = new Set()
  store.dailyAchievements = []
  store.riderDetails = []
  store.stationAggs = new Map()
  store.cityAggs = new Map()
  store.isCalculated = false
  store.logs = []

  try {
    store.addLog('info', '开始解析分母名单表...')
    const denominators = await parseDenominatorFile(denominatorFile.value!)
    store.denominators = denominators
    store.addLog('success', `分母表解析完毕 (${denominators.length} 行)`)

    store.addLog('info', '开始解析昨日骑手表...')
    const activeSet = await parseActiveRiderFile(activeRiderFile.value!)
    store.activeRiders = activeSet
    store.addLog('success', `昨日在职表解析完毕 (${activeSet.size} 人)`)

    const today = new Date()
    const monthPrefix = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}`
    store.addLog('info', `开始解析达成明细文件夹 (过滤前缀: ${monthPrefix})...`)
    const achievements = await parseDailyAchievementFiles(achievementFiles.value!, monthPrefix)
    store.dailyAchievements = achievements
    store.addLog('success', `达成明细解析完毕 (${achievements.length} 条记录)`)

    await store.runCalculation()
  } catch (e) {
    store.addLog('error', `执行出错: ${e}`)
    message.error(`计算出错: ${e}`)
  }
}
</script>
