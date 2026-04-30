<template>
  <span
    class="px-1.5 py-0.5 rounded text-label font-label"
    :class="tagClass"
  >{{ label }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  type: '达成' | '未达成' | '高危' | '超级高危' | '无法达成' | '1档兜底' | '2档兜底' | '3档兜底' | '强排' | string
}>(), {})

const tagClass = computed(() => {
  switch (props.type) {
    case '达成':
      return 'bg-green-100 text-green-700'
    case '未达成':
      return 'bg-gray-100 text-gray-600'
    case '高危':
      return 'bg-error text-white'
    case '超级高危':
      return 'bg-error text-white'
    case '无法达成':
      return 'bg-gray-200 text-gray-500'
    case '1档兜底':
    case '2档兜底':
    case '3档兜底':
      return 'bg-secondary-container text-on-secondary-container'
    case '进入强排逻辑':
      return 'bg-tertiary-container text-on-tertiary-container'
    default:
      return 'bg-gray-100 text-gray-600'
  }
})

const label = computed(() => props.type)
</script>
