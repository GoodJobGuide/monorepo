<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useVoice } from '../composables/useVoice'

const emit = defineEmits<{
  recorded: [blob: Blob, duration: number, waveform: number[]]
  cancel: []
}>()

const { isRecording, duration, waveformData, start, stop, cancel } = useVoice()

// ── State ────────────────────────────────────────────────────────────────────

const isStarted = ref(false)
const errorMsg = ref('')

// Mobile long-press tracking
const isHolding = ref(false)
const holdCancelled = ref(false)
const SLIDE_UP_THRESHOLD = 60 // px

// ── Computed ─────────────────────────────────────────────────────────────────

const durationLabel = computed(() => {
  const s = duration.value
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
})

const waveformBars = computed(() => {
  const data = waveformData.value
  if (data.length === 0)
    return Array.from({ length: 30 }).fill(0.1)
  // Sample down to 30 bars
  const bars: number[] = []
  const step = data.length / 30
  for (let i = 0; i < 30; i++) {
    const idx = Math.floor(i * step)
    bars.push(Math.max(0.08, data[idx] ?? 0.08))
  }
  return bars
})

// ── PC interaction: click to start/stop ──────────────────────────────────────

async function handleToggle() {
  if (!isStarted.value) {
    errorMsg.value = ''
    try {
      await start()
      isStarted.value = true
    }
    catch (e: unknown) {
      errorMsg.value = e instanceof Error ? e.message : '无法访问麦克风'
    }
    return
  }

  // Already recording — stop and emit
  try {
    const result = await stop()
    isStarted.value = false
    emit('recorded', result.blob, result.duration, result.waveform)
  }
  catch {}
}

function handleCancel() {
  cancel()
  isStarted.value = false
  isHolding.value = false
  holdCancelled.value = false
  emit('cancel')
}

// ── Mobile long-press ─────────────────────────────────────────────────────────

let touchStartY = 0

async function onTouchStart(e: TouchEvent) {
  e.preventDefault()
  touchStartY = e.touches[0]?.clientY ?? 0
  holdCancelled.value = false
  isHolding.value = true
  errorMsg.value = ''

  try {
    await start()
    isStarted.value = true
  }
  catch (err: unknown) {
    isHolding.value = false
    errorMsg.value = err instanceof Error ? err.message : '无法访问麦克风'
  }
}

async function onTouchEnd(e: TouchEvent) {
  e.preventDefault()
  if (!isHolding.value || !isStarted.value)
    return

  const endY = e.changedTouches[0]?.clientY ?? touchStartY
  const deltaY = touchStartY - endY

  isHolding.value = false

  if (deltaY >= SLIDE_UP_THRESHOLD || holdCancelled.value) {
    // Slid up → cancel
    cancel()
    isStarted.value = false
    holdCancelled.value = false
    emit('cancel')
  }
  else {
    // Released normally → send
    try {
      const result = await stop()
      isStarted.value = false
      emit('recorded', result.blob, result.duration, result.waveform)
    }
    catch {}
  }
}

function onTouchMove(e: TouchEvent) {
  if (!isHolding.value)
    return
  const currentY = e.touches[0]?.clientY ?? touchStartY
  const deltaY = touchStartY - currentY
  if (deltaY >= SLIDE_UP_THRESHOLD) {
    holdCancelled.value = true
  }
  else {
    holdCancelled.value = false
  }
}

onUnmounted(() => {
  if (isStarted.value)
    cancel()
})
</script>

<template>
  <div class="voice-recorder">
    <!-- Waveform visualization -->
    <div class="waveform" :class="{ 'waveform--active': isRecording }">
      <div
        v-for="(bar, i) in waveformBars"
        :key="i"
        class="waveform-bar"
        :style="{ height: `${Math.round(bar * 36) + 4}px` }"
      />
    </div>

    <!-- Duration -->
    <div class="duration-label" :class="{ 'duration-label--recording': isRecording }">
      <span v-if="isRecording" class="rec-dot" />
      {{ isRecording ? durationLabel : isStarted ? '准备中...' : '点击开始录音' }}
    </div>

    <!-- Error -->
    <div v-if="errorMsg" class="error-msg">
      {{ errorMsg }}
    </div>

    <!-- Slide-up hint on mobile hold -->
    <div v-if="isHolding" class="slide-hint" :class="{ 'slide-hint--cancel': holdCancelled }">
      {{ holdCancelled ? '松开取消' : '上滑取消' }}
    </div>

    <!-- Controls -->
    <div class="controls">
      <button class="btn-cancel" type="button" @click="handleCancel">
        取消
      </button>

      <!-- PC: click button -->
      <button
        class="btn-record"
        :class="{ 'btn-record--recording': isRecording }"
        type="button"
        @click.prevent="handleToggle"
        @touchstart.prevent="onTouchStart"
        @touchend.prevent="onTouchEnd"
        @touchmove.prevent="onTouchMove"
      >
        <span v-if="!isRecording" class="mic-icon">🎙️</span>
        <span v-else class="stop-icon" />
      </button>

      <div class="spacer" />
    </div>
  </div>
</template>

<style scoped>
.voice-recorder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 16px 12px 12px;
  background: var(--chat-input-bg);
}

.waveform {
  display: flex;
  align-items: center;
  gap: 3px;
  height: 44px;
  opacity: 0.4;
  transition: opacity 0.3s;
}

.waveform--active {
  opacity: 1;
}

.waveform-bar {
  width: 3px;
  min-height: 4px;
  border-radius: 2px;
  background: var(--gj-primary);
  transition: height 0.1s ease-out;
  flex-shrink: 0;
}

.duration-label {
  font-size: 18px;
  font-weight: 600;
  color: var(--gj-muted);
  display: flex;
  align-items: center;
  gap: 6px;
  transition: color 0.2s;
}

.duration-label--recording {
  color: var(--gj-text);
}

.rec-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e53935;
  animation: blink 1s step-start infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.error-msg {
  font-size: 12px;
  color: var(--gj-danger);
  text-align: center;
}

.slide-hint {
  font-size: 13px;
  color: var(--gj-muted);
  transition: color 0.15s;
}

.slide-hint--cancel {
  color: var(--gj-danger);
  font-weight: 600;
}

.controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 16px;
}

.btn-cancel {
  background: none;
  border: none;
  color: var(--gj-muted);
  font-size: 14px;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: var(--gj-radius-sm);
  transition: color 0.15s, background 0.15s;
  flex: 1;
  text-align: left;
}

.btn-cancel:hover {
  color: var(--gj-text);
  background: var(--gj-hover);
}

.btn-record {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: none;
  background: var(--gj-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s, transform 0.15s;
  flex-shrink: 0;
  touch-action: none;
  user-select: none;
}

.btn-record:active {
  transform: scale(0.94);
}

.btn-record--recording {
  background: #e53935;
}

.mic-icon {
  font-size: 24px;
  line-height: 1;
}

.stop-icon {
  width: 18px;
  height: 18px;
  background: #fff;
  border-radius: 3px;
}

.spacer {
  flex: 1;
}
</style>
