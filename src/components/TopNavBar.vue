<template>
  <header class="bg-slate-900 h-14 w-full fixed top-0 z-50 border-b border-slate-800 shadow-sm">
    <div class="flex items-center justify-between px-6 w-full max-w-[1440px] mx-auto h-full">
      <div class="flex items-center gap-8 h-full">
        <span class="text-white text-lg font-bold tracking-tight">有效留存骑手监控</span>
        <nav class="flex gap-6 h-full font-sans text-sm tracking-tight font-medium">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="h-full flex items-center px-2 transition-all duration-200 cursor-pointer"
            :class="isActive(item.path)
              ? 'text-white border-b-2 border-blue-500'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'"
          >
            {{ item.label }}
          </router-link>
        </nav>
      </div>
      <div class="flex items-center gap-4">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const navItems = [
  { label: '数据导入', path: '/' },
  { label: '总览', path: '/dashboard' },
  { label: '城市维度', path: '/city-overview' },
  { label: '站点骑手维度', path: '/rider-details' },
]

function isActive(path: string) {
  return route.path === path
}
</script>
