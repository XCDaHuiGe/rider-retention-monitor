<template>
  <div class="space-y-1">
    <label class="font-label text-label text-on-surface-variant">{{ label }}</label>
    <div
      class="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors"
      :class="[
        isDragOver ? 'border-primary bg-primary/5' : 'border-outline-variant bg-surface-bright hover:bg-surface-container',
        error ? 'border-error' : ''
      ]"
      @click="triggerInput"
      @dragover.prevent="isDragOver = true"
      @dragleave="isDragOver = false"
      @drop.prevent="handleDrop"
    >
      <input
        ref="inputRef"
        type="file"
        :accept="accept"
        :webkitdirectory="isFolder ? 'webkitdirectory' : undefined"
        :multiple="isFolder"
        class="hidden"
        @change="handleFileChange"
      />
      <span class="material-symbols-outlined text-4xl text-outline mb-2" :class="isDragOver ? 'text-primary' : ''">
        {{ icon }}
      </span>
      <span class="font-label text-label text-on-surface-variant text-center">{{ hint }}</span>
      <span v-if="fileName" class="font-body-sm text-label text-primary mt-1 truncate max-w-full">{{ fileName }}</span>
      <span v-if="error" class="text-error text-xs mt-1">{{ error }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(defineProps<{
  label: string
  accept?: string
  isFolder?: boolean
  icon?: string
  hint?: string
  modelValue?: File | File[] | null
  error?: string
}>(), {
  accept: '.xlsx,.xls',
  isFolder: false,
  icon: 'upload_file',
  hint: '点击或拖拽文件至此',
})

const emit = defineEmits<{
  'update:modelValue': [file: File | File[] | null]
}>()

const inputRef = ref<HTMLInputElement>()
const isDragOver = ref(false)
const fileName = ref('')

function triggerInput() {
  inputRef.value?.click()
}

function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (!files || files.length === 0) return
  const fileList = props.isFolder ? Array.from(files) : files[0]
  fileName.value = props.isFolder ? `${files.length} 个文件` : files[0].name
  emit('update:modelValue', fileList as any)
}

function handleDrop(e: DragEvent) {
  isDragOver.value = false
  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return
  const fileList = props.isFolder ? Array.from(files) : files[0]
  fileName.value = props.isFolder ? `${files.length} 个文件` : files[0].name
  emit('update:modelValue', fileList as any)
}
</script>
