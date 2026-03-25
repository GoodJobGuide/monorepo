<script setup lang="ts">
import type { FileMetadata } from '../types/index'
import { computed } from 'vue'

const props = defineProps<{
  metadata: FileMetadata
}>()

function formatSize(bytes: number): string {
  if (bytes < 1024)
    return `${bytes} B`
  if (bytes < 1024 * 1024)
    return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

function getFileIcon(mimeType: string): string {
  if (mimeType.startsWith('audio/'))
    return '🎵'
  if (mimeType.startsWith('video/'))
    return '🎬'
  if (mimeType.startsWith('image/'))
    return '🖼️'
  if (mimeType.includes('pdf'))
    return '📄'
  if (mimeType.includes('word') || mimeType.includes('document') || mimeType.includes('text/'))
    return '📝'
  if (mimeType.includes('sheet') || mimeType.includes('excel') || mimeType.includes('csv'))
    return '📊'
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint'))
    return '📊'
  if (mimeType.includes('zip') || mimeType.includes('tar') || mimeType.includes('gz') || mimeType.includes('rar') || mimeType.includes('7z'))
    return '📦'
  return '📄'
}

function handleDownload() {
  const a = document.createElement('a')
  a.href = props.metadata.url
  a.download = props.metadata.filename
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

const fileIcon = computed(() => getFileIcon(props.metadata.mimeType))
const fileSize = computed(() => formatSize(props.metadata.size))
</script>

<template>
  <div class="file-bubble" @click="handleDownload">
    <div class="file-icon">
      {{ fileIcon }}
    </div>
    <div class="file-info">
      <span class="file-name">{{ metadata.filename }}</span>
      <span class="file-size">{{ fileSize }}</span>
    </div>
    <div class="download-icon">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.file-bubble {
  display: flex;
  align-items: center;
  gap: var(--gj-space-sm);
  padding: var(--gj-space-sm) var(--gj-space-md);
  height: 72px;
  min-width: 200px;
  max-width: 280px;
  cursor: pointer;
  border-radius: var(--gj-radius-sm);
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(0, 0, 0, 0.04);
  transition: background 0.15s;
  box-sizing: border-box;
}

[data-theme="dark"] .file-bubble {
  border-color: rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
}

.file-bubble:hover {
  background: rgba(0, 0, 0, 0.08);
}

[data-theme="dark"] .file-bubble:hover {
  background: rgba(255, 255, 255, 0.1);
}

.file-icon {
  font-size: 28px;
  flex-shrink: 0;
  line-height: 1;
}

.file-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.file-name {
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: inherit;
}

.file-size {
  font-size: 11px;
  color: var(--gj-muted);
}

.download-icon {
  flex-shrink: 0;
  color: var(--gj-muted);
  opacity: 0.6;
  transition: opacity 0.15s;
}

.file-bubble:hover .download-icon {
  opacity: 1;
}
</style>
