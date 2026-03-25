<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(defineProps<{
  currentAvatar?: string
  maxSize?: number
  uploadFn: (file: File) => Promise<string>
}>(), {
  currentAvatar: undefined,
  maxSize: 2 * 1024 * 1024,
})

const emit = defineEmits<{
  'update:currentAvatar': [url: string]
}>()

const uploading = ref(false)
const error = ref('')
const fileInputRef = ref<HTMLInputElement | null>(null)

async function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file)
    return
  input.value = ''

  if (file.size > props.maxSize) {
    error.value = `File too large (max ${Math.round(props.maxSize / 1024 / 1024)}MB)`
    return
  }

  error.value = ''
  uploading.value = true
  try {
    const url = await props.uploadFn(file)
    emit('update:currentAvatar', url)
  }
  catch {
    error.value = 'Upload failed'
  }
  finally {
    uploading.value = false
  }
}
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <div
      class="relative h-24 w-24 cursor-pointer overflow-hidden rounded-full border-2 border-dashed border-[var(--gj-border)] bg-[var(--gj-elevated)] transition-colors hover:border-[var(--gj-primary)]"
      @click="fileInputRef?.click()"
    >
      <img v-if="currentAvatar" :src="currentAvatar" class="h-full w-full object-cover" alt="Avatar">
      <div v-else class="flex h-full w-full items-center justify-center">
        <i class="fa-regular fa-image text-2xl text-[var(--gj-muted)]" />
      </div>
      <!-- Upload overlay -->
      <div v-if="uploading" class="absolute inset-0 flex items-center justify-center bg-black/40">
        <i class="fa-solid fa-spinner fa-spin text-lg text-white" />
      </div>
      <!-- Hover overlay -->
      <div v-if="!uploading" class="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity hover:opacity-100">
        <i class="fa-solid fa-camera text-lg text-white" />
      </div>
    </div>
    <p v-if="error" class="text-[12px] text-[var(--gj-danger)]">
      {{ error }}
    </p>
    <input ref="fileInputRef" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="handleFileSelect">
  </div>
</template>
