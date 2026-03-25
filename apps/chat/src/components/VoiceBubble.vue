<script setup lang="ts">
import type { VoiceMetadata } from '../types/index'
import { computed, onUnmounted, ref } from 'vue'

const props = defineProps<{
  metadata: VoiceMetadata
}>()

const isPlaying = ref(false)
const progress = ref(0)
const currentTime = ref(0)

let audio: HTMLAudioElement | null = null
let animFrame: number | null = null

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

const waveformBars = computed(() => {
  const bars = props.metadata.waveform
  if (!bars.length)
    return []
  const max = Math.max(...bars, 1)
  return bars.map(v => Math.max(0.08, v / max))
})

function updateProgress() {
  if (!audio)
    return
  currentTime.value = audio.currentTime
  progress.value = audio.duration > 0 ? audio.currentTime / audio.duration : 0
  if (!audio.paused) {
    animFrame = requestAnimationFrame(updateProgress)
  }
}

function togglePlay() {
  if (!audio) {
    audio = new Audio(props.metadata.url)
    audio.addEventListener('ended', () => {
      isPlaying.value = false
      progress.value = 0
      currentTime.value = 0
    })
    audio.addEventListener('error', () => {
      isPlaying.value = false
    })
  }

  if (isPlaying.value) {
    audio.pause()
    isPlaying.value = false
    if (animFrame !== null) {
      cancelAnimationFrame(animFrame)
      animFrame = null
    }
  }
  else {
    audio.play().then(() => {
      isPlaying.value = true
      animFrame = requestAnimationFrame(updateProgress)
    }).catch(() => {
      isPlaying.value = false
    })
  }
}

function seekTo(event: MouseEvent) {
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
  if (audio && audio.duration) {
    audio.currentTime = ratio * audio.duration
    progress.value = ratio
    currentTime.value = audio.currentTime
  }
}

onUnmounted(() => {
  if (animFrame !== null)
    cancelAnimationFrame(animFrame)
  if (audio) {
    audio.pause()
    audio = null
  }
})

const displayTime = computed(() =>
  isPlaying.value ? formatDuration(currentTime.value) : formatDuration(props.metadata.duration),
)
</script>

<template>
  <div class="voice-bubble">
    <button class="play-btn" :aria-label="isPlaying ? '暂停' : '播放'" @click="togglePlay">
      <svg v-if="!isPlaying" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M8 5v14l11-7z" />
      </svg>
      <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <rect x="6" y="4" width="4" height="16" />
        <rect x="14" y="4" width="4" height="16" />
      </svg>
    </button>

    <div class="waveform" role="progressbar" :aria-valuenow="Math.round(progress * 100)" aria-valuemin="0" aria-valuemax="100" @click="seekTo">
      <div
        v-for="(bar, i) in waveformBars"
        :key="i"
        class="waveform-bar"
        :class="{ played: i / waveformBars.length <= progress }"
        :style="{ height: `${Math.round(bar * 32)}px` }"
      />
    </div>

    <span class="duration">{{ displayTime }}</span>
  </div>
</template>

<style scoped>
.voice-bubble {
  display: flex;
  align-items: center;
  gap: var(--gj-space-sm);
  height: 56px;
  min-width: 180px;
  max-width: 280px;
  padding: 0 4px;
}

.play-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: currentColor;
  background: rgba(0, 0, 0, 0.12);
  color: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.15s;
}

[data-theme="dark"] .play-btn {
  background: rgba(255, 255, 255, 0.15);
}

.play-btn:hover {
  background: rgba(0, 0, 0, 0.2);
}

[data-theme="dark"] .play-btn:hover {
  background: rgba(255, 255, 255, 0.22);
}

.waveform {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 2px;
  height: 36px;
  cursor: pointer;
  overflow: hidden;
}

.waveform-bar {
  flex: 1;
  min-width: 2px;
  max-width: 4px;
  border-radius: 2px;
  background: currentColor;
  opacity: 0.3;
  transition: opacity 0.15s;
}

.waveform-bar.played {
  opacity: 0.9;
}

.duration {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  opacity: 0.7;
  flex-shrink: 0;
  min-width: 32px;
  text-align: right;
}
</style>
