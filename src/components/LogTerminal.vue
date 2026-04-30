<template>
  <div class="bg-slate-900 border border-slate-800 rounded shadow-2xl overflow-hidden">
    <div class="bg-slate-800 px-4 py-2 flex items-center justify-between">
      <div class="flex gap-2">
        <div class="w-3 h-3 rounded-full bg-red-500/80"></div>
        <div class="w-3 h-3 rounded-full bg-amber-500/80"></div>
        <div class="w-3 h-3 rounded-full bg-emerald-500/80"></div>
      </div>
      <span class="font-data-md text-slate-400 text-[10px] uppercase tracking-widest">Process Terminal v1.0</span>
    </div>
    <div
      ref="terminalRef"
      class="h-[280px] overflow-y-auto p-4 font-data-md text-emerald-400 custom-scrollbar bg-slate-950/50"
    >
      <p
        v-for="(log, index) in logs"
        :key="index"
        class="mb-1"
        :class="getLogClass(log)"
      >{{ formatLogDisplay(log) }}</p>
      <p v-if="isCalculating" class="mb-1 opacity-80 text-white animate-pulse">_</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'

const props = defineProps<{
  logs: string[]
  isCalculating?: boolean
}>()

const terminalRef = ref<HTMLDivElement>()

function parseLogType(raw: string): 'info' | 'success' | 'warning' | 'error' {
  const match = raw.match(/\[(info|success|warning|error)\]/i)
  return (match?.[1]?.toLowerCase() ?? 'info') as 'info' | 'success' | 'warning' | 'error'
}

function getLogClass(raw: string): string {
  const type = parseLogType(raw)
  switch (type) {
    case 'success': return 'text-emerald-400'
    case 'warning': return 'text-amber-400'
    case 'error': return 'text-red-400'
    default: return 'text-blue-400'
  }
}

function formatLogDisplay(raw: string): string {
  return raw.replace(/\[(info|success|warning|error)\]/gi, '').trim()
}

watch(() => props.logs, async () => {
  await nextTick()
  if (terminalRef.value) {
    terminalRef.value.scrollTop = terminalRef.value.scrollHeight
  }
}, { deep: true })
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: #1e293b; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #475569; border-radius: 3px; }
</style>
