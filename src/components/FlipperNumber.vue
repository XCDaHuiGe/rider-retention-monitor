<template>
  <div class="font-data-lg text-2xl text-primary digit-flipper">
    {{ displayValue }}
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  value: number | string
  prefix?: string
  suffix?: string
}>(), {
  prefix: '',
  suffix: ''
})

const displayValue = ref(`${props.prefix}${props.value}${props.suffix}`)

watch(() => props.value, (newVal) => {
  displayValue.value = `${props.prefix}${newVal}${props.suffix}`
})
</script>

<style scoped>
.digit-flipper {
  font-family: 'Roboto Mono', monospace;
  letter-spacing: -1px;
}
</style>
