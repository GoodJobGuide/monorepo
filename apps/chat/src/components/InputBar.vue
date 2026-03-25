<script setup lang="ts">
import type { Ref } from 'vue'
import type { ChatMessage } from '../types/index'
import { computed, inject, nextTick, onUnmounted, ref } from 'vue'
import { useMention } from '../composables/useMention'
import { useUpload } from '../composables/useUpload'
import EmojiPicker from './EmojiPicker.vue'
import MentionPopup from './MentionPopup.vue'
import VoiceRecorder from './VoiceRecorder.vue'

// ── Props / Emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  channelId: string
  disabled: boolean
  members?: Array<{ identityId: string, name: string, mode: string, avatar: string | null }>
}>()

const emit = defineEmits<{
  send: [payload: { type: string, content?: string, replyToId?: string, metadata?: Record<string, unknown> }]
}>()

// ── Injection ─────────────────────────────────────────────────────────────────

const gatewayUrl = inject<Ref<string>>('gatewayUrl')

// ── Refs ──────────────────────────────────────────────────────────────────────

const inputEl = ref<HTMLDivElement | null>(null)
const isDragging = ref(false)

// Reply state
const replyTo = ref<ChatMessage | null>(null)

// UI toggles
const showEmojiPicker = ref(false)
const showVoiceRecorder = ref(false)

// Char count
const charCount = ref(0)
const MAX_CHARS = 5000
const WARN_CHARS = 4000

// ── Upload ────────────────────────────────────────────────────────────────────

const { isUploading, progress: uploadProgress, upload } = useUpload(
  gatewayUrl?.value ?? window.location.origin,
)

// ── Mention ───────────────────────────────────────────────────────────────────

const mention = useMention()
const mentionMembers = computed(() => props.members ?? [])

// ── Helpers ───────────────────────────────────────────────────────────────────

function getPlainText(): string {
  return inputEl.value?.textContent ?? ''
}

function getCursorOffset(): number {
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0 || !inputEl.value)
    return 0
  const range = sel.getRangeAt(0)
  const preRange = range.cloneRange()
  preRange.selectNodeContents(inputEl.value)
  preRange.setEnd(range.endContainer, range.endOffset)
  return preRange.toString().length
}

function setCaretToEnd() {
  if (!inputEl.value)
    return
  const range = document.createRange()
  const sel = window.getSelection()
  range.selectNodeContents(inputEl.value)
  range.collapse(false)
  sel?.removeAllRanges()
  sel?.addRange(range)
}

// ── Exposed API ───────────────────────────────────────────────────────────────

function setReplyTo(message: ChatMessage) {
  replyTo.value = message
  nextTick(() => inputEl.value?.focus())
}

function clearReply() {
  replyTo.value = null
}

defineExpose({ setReplyTo, clearReply })

// ── Reply computed ────────────────────────────────────────────────────────────

const replyPreviewName = computed(() => {
  if (!replyTo.value)
    return ''
  const m = replyTo.value
  return m.identityMode === 'anonymous' ? (m.anonymousName ?? '匿名用户') : (m.nickname ?? m.username ?? '')
})

const replyPreviewContent = computed(() => {
  if (!replyTo.value)
    return ''
  const m = replyTo.value
  if (m.type === 'image')
    return '[图片]'
  if (m.type === 'file')
    return '[文件]'
  if (m.type === 'voice')
    return '[语音]'
  const text = m.content ?? ''
  return text.length > 100 ? `${text.slice(0, 100)}…` : text
})

// ── Send logic ────────────────────────────────────────────────────────────────

function sendText() {
  if (!inputEl.value)
    return
  const text = getPlainText().trim()
  if (!text || text.length > MAX_CHARS)
    return

  emit('send', {
    type: 'text',
    content: text,
    ...(replyTo.value ? { replyToId: replyTo.value.id } : {}),
  })

  inputEl.value.textContent = ''
  charCount.value = 0
  clearReply()
}

// ── Keyboard handler ──────────────────────────────────────────────────────────

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    if (!mention.isActive.value) {
      sendText()
    }
  }
}

// ── Input handler ─────────────────────────────────────────────────────────────

function onInput() {
  const text = getPlainText()
  charCount.value = text.length

  // Enforce max chars
  if (text.length > MAX_CHARS && inputEl.value) {
    const trimmed = text.slice(0, MAX_CHARS)
    inputEl.value.textContent = trimmed
    setCaretToEnd()
    charCount.value = MAX_CHARS
  }

  // Mention detection
  const cursor = getCursorOffset()
  mention.onInput(text, cursor)
  if (mention.isActive.value && inputEl.value) {
    mention.updatePosition(inputEl.value)
  }
}

// ── Emoji ─────────────────────────────────────────────────────────────────────

function onEmojiSelect(emoji: string) {
  showEmojiPicker.value = false
  if (!inputEl.value)
    return
  inputEl.value.focus()
  document.execCommand('insertText', false, emoji)
  charCount.value = getPlainText().length
}

// ── Mention selection ─────────────────────────────────────────────────────────

function onMentionSelect(member: { identityId: string, name: string, mode: string, avatar: string | null }) {
  if (!inputEl.value)
    return
  const text = getPlainText()
  const newText = mention.insertMention(text, member.name)
  inputEl.value.textContent = newText
  setCaretToEnd()
  charCount.value = newText.length
}

// ── Voice recorded ────────────────────────────────────────────────────────────

async function onVoiceRecorded(blob: Blob, duration: number, waveform: number[]) {
  showVoiceRecorder.value = false
  const file = new File([blob], `voice_${Date.now()}.webm`, { type: blob.type })

  try {
    const result = await upload(file)
    emit('send', {
      type: 'voice',
      ...(replyTo.value ? { replyToId: replyTo.value.id } : {}),
      metadata: {
        url: result.url,
        duration,
        waveform,
        mimeType: result.mimeType,
      } satisfies Record<string, unknown>,
    })
    clearReply()
  }
  catch (err: unknown) {
    console.error('Voice upload failed:', err)
  }
}

// ── Paste image ───────────────────────────────────────────────────────────────

async function onPaste(e: ClipboardEvent) {
  const items = e.clipboardData?.items
  if (!items)
    return

  for (const item of items) {
    if (item.type.startsWith('image/')) {
      e.preventDefault()
      const file = item.getAsFile()
      if (!file)
        continue
      await uploadAndSendFile(file, 'image')
      return
    }
  }
}

// ── Drag & drop ───────────────────────────────────────────────────────────────

function onDragover(e: DragEvent) {
  e.preventDefault()
  isDragging.value = true
}

function onDragleave() {
  isDragging.value = false
}

async function onDrop(e: DragEvent) {
  e.preventDefault()
  isDragging.value = false
  const files = e.dataTransfer?.files
  if (!files?.length)
    return
  for (const file of files) {
    await uploadAndSendFile(file, file.type.startsWith('image/') ? 'image' : 'file')
  }
}

// ── File input ────────────────────────────────────────────────────────────────

async function onFileInput(e: Event) {
  const target = e.target as HTMLInputElement | null
  const files = target?.files
  if (!files?.length)
    return
  for (const file of files) {
    await uploadAndSendFile(file, file.type.startsWith('image/') ? 'image' : 'file')
  }
  // Reset input value so same file can be re-selected
  // Guard: target may be null if DOM element was removed during async upload
  if (target)
    target.value = ''
}

// ── Upload helper ─────────────────────────────────────────────────────────────

async function uploadAndSendFile(file: File, type: 'image' | 'file') {
  try {
    const result = await upload(file)

    if (type === 'image') {
      // Get image dimensions before sending
      const dims = await getImageDimensions(result.url).catch(() => ({ width: 0, height: 0 }))
      emit('send', {
        type: 'image',
        ...(replyTo.value ? { replyToId: replyTo.value.id } : {}),
        metadata: {
          url: result.url,
          filename: result.filename,
          size: result.size,
          mimeType: result.mimeType,
          width: dims.width,
          height: dims.height,
        } satisfies Record<string, unknown>,
      })
    }
    else {
      emit('send', {
        type: 'file',
        ...(replyTo.value ? { replyToId: replyTo.value.id } : {}),
        metadata: {
          url: result.url,
          filename: result.filename,
          size: result.size,
          mimeType: result.mimeType,
        } satisfies Record<string, unknown>,
      })
    }
    clearReply()
  }
  catch (err: unknown) {
    console.error('Upload failed:', err)
  }
}

function getImageDimensions(url: string): Promise<{ width: number, height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = reject
    img.src = url
  })
}

// ── Click outside to close pickers ───────────────────────────────────────────

function onClickOutside(e: MouseEvent) {
  const target = e.target as Node
  if (showEmojiPicker.value) {
    const pickerEl = document.querySelector('.emoji-picker-anchor')
    if (pickerEl && !pickerEl.contains(target)) {
      showEmojiPicker.value = false
    }
  }
}

document.addEventListener('click', onClickOutside)

onUnmounted(() => {
  document.removeEventListener('click', onClickOutside)
})
</script>

<template>
  <div class="input-bar" :class="{ 'input-bar--dragging': isDragging }">
    <!-- Reply preview -->
    <div v-if="replyTo" class="reply-banner">
      <div class="reply-bar-accent" />
      <div class="reply-text">
        <span class="reply-label">回复 </span>
        <span class="reply-name">{{ replyPreviewName }}</span>
        <span class="reply-content-preview">{{ replyPreviewContent }}</span>
      </div>
      <button class="reply-close" type="button" @click="clearReply">
        ✕
      </button>
    </div>

    <!-- Voice recorder (replaces input area) -->
    <VoiceRecorder
      v-if="showVoiceRecorder"
      @recorded="onVoiceRecorded"
      @cancel="showVoiceRecorder = false"
    />

    <template v-else>
      <!-- Toolbar -->
      <div class="toolbar">
        <!-- Emoji picker trigger -->
        <div class="emoji-picker-anchor" style="position: relative;">
          <button
            class="tool-btn"
            type="button"
            :disabled="disabled"
            :class="{ 'tool-btn--active': showEmojiPicker }"
            @click.stop="showEmojiPicker = !showEmojiPicker"
          >
            😊
          </button>
          <!-- Emoji picker popover -->
          <div v-if="showEmojiPicker" class="emoji-picker-popover">
            <EmojiPicker @select="onEmojiSelect" />
          </div>
        </div>

        <!-- File attachment -->
        <label class="tool-btn" :class="{ 'tool-btn--disabled': disabled || isUploading }">
          <span>📎</span>
          <input
            type="file"
            class="hidden-input"
            :disabled="disabled || isUploading"
            multiple
            accept="image/*,video/mp4,video/webm,audio/webm,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
            @change="onFileInput"
          >
        </label>

        <!-- Voice recorder 暂时隐藏 -->
        <button
          v-if="false"
          class="tool-btn"
          type="button"
          :disabled="disabled"
          @click="showVoiceRecorder = true"
        >
          🎙️
        </button>
      </div>

      <!-- Input area + send button -->
      <div class="input-row">
        <div class="input-wrap">
          <!-- Mention popup -->
          <div v-if="mention.isActive.value" class="mention-popup-container">
            <MentionPopup
              :members="mentionMembers"
              :query="mention.query.value"
              :visible="mention.isActive.value"
              @select="onMentionSelect"
              @close="mention.reset()"
            />
          </div>

          <!-- Contenteditable input -->
          <div
            ref="inputEl"
            class="input-content"
            :class="{ 'input-content--disabled': disabled }"
            contenteditable="true"
            :data-placeholder="disabled ? '当前无法发言' : '发送消息...'"
            role="textbox"
            aria-multiline="true"
            @keydown="onKeydown"
            @input="onInput"
            @paste="onPaste"
            @dragover="onDragover"
            @dragleave="onDragleave"
            @drop="onDrop"
          />

          <!-- Upload progress overlay -->
          <div v-if="isUploading" class="upload-progress">
            <div class="upload-progress-bar" :style="{ width: `${uploadProgress}%` }" />
            <span class="upload-progress-text">上传中 {{ uploadProgress }}%</span>
          </div>
        </div>

        <!-- Char count warning -->
        <div v-if="charCount > WARN_CHARS" class="char-count" :class="{ 'char-count--over': charCount > MAX_CHARS }">
          {{ charCount }}/{{ MAX_CHARS }}
        </div>

        <!-- Send button -->
        <button
          class="send-btn"
          type="button"
          :disabled="disabled || charCount === 0 || charCount > MAX_CHARS || isUploading"
          @click="sendText"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M22 2L11 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.input-bar {
  background: var(--chat-input-bg);
  border-top: 1px solid var(--chat-input-border);
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.15s;
}

.input-bar--dragging {
  box-shadow: inset 0 0 0 2px var(--gj-primary);
}

/* Reply banner */
.reply-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px 0;
  min-height: 32px;
}

.reply-bar-accent {
  width: 3px;
  height: 28px;
  background: var(--gj-primary);
  border-radius: 2px;
  flex-shrink: 0;
}

.reply-text {
  flex: 1;
  display: flex;
  align-items: baseline;
  gap: 4px;
  min-width: 0;
  font-size: 12px;
  overflow: hidden;
}

.reply-label {
  color: var(--gj-muted);
  white-space: nowrap;
}

.reply-name {
  color: var(--gj-primary);
  font-weight: 600;
  white-space: nowrap;
}

.reply-content-preview {
  color: var(--gj-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.reply-close {
  background: none;
  border: none;
  color: var(--gj-muted);
  font-size: 12px;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: var(--gj-radius-sm);
  flex-shrink: 0;
  transition: color 0.12s;
}

.reply-close:hover {
  color: var(--gj-text);
}

/* Toolbar */
.toolbar {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 8px 0;
}

.tool-btn {
  background: none;
  border: none;
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: var(--gj-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: var(--gj-muted);
  transition: background 0.12s, color 0.12s;
  padding: 0;
  flex-shrink: 0;
}

.tool-btn:hover:not(:disabled) {
  background: var(--gj-hover);
  color: var(--gj-text);
}

.tool-btn--active {
  background: var(--gj-hover);
  color: var(--gj-text);
}

.tool-btn:disabled,
.tool-btn--disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.hidden-input {
  display: none;
}

/* Emoji picker popover */
.emoji-picker-popover {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 0;
  z-index: 100;
}

/* Input row */
.input-row {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  padding: 4px 8px 8px;
}

.input-wrap {
  flex: 1;
  position: relative;
  min-width: 0;
}

/* Mention popup anchored above the input */
.mention-popup-container {
  position: absolute;
  bottom: calc(100% + 4px);
  left: 0;
  z-index: 99;
}

.input-content {
  min-height: 36px;
  max-height: 160px;
  overflow-y: auto;
  padding: 8px 10px;
  background: var(--gj-panel);
  border: 1px solid var(--chat-input-border);
  border-radius: var(--gj-radius-md);
  color: var(--gj-text);
  font-size: 14px;
  line-height: 1.5;
  outline: none;
  white-space: pre-wrap;
  word-break: break-word;
  transition: border-color 0.15s;
  box-sizing: border-box;
}

.input-content:focus {
  border-color: var(--gj-primary);
}

.input-content--disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.input-content:empty::before {
  content: attr(data-placeholder);
  color: var(--gj-muted);
  pointer-events: none;
}

/* Upload progress */
.upload-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--gj-hover);
  border-radius: 0 0 var(--gj-radius-md) var(--gj-radius-md);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-progress-bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: var(--gj-primary);
  transition: width 0.2s;
}

.upload-progress-text {
  position: absolute;
  font-size: 10px;
  color: var(--gj-muted);
  bottom: 4px;
  right: 6px;
  display: none; /* shown only when overlay is taller */
}

/* Char count */
.char-count {
  font-size: 11px;
  color: var(--gj-muted);
  white-space: nowrap;
  padding-bottom: 4px;
}

.char-count--over {
  color: var(--gj-danger);
  font-weight: 600;
}

/* Send button */
.send-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--gj-radius-md);
  border: none;
  background: var(--gj-primary);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.15s, opacity 0.15s, transform 0.1s;
}

.send-btn:hover:not(:disabled) {
  opacity: 0.88;
}

.send-btn:active:not(:disabled) {
  transform: scale(0.94);
}

.send-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* PC: taller input area */
@media (min-width: 768px) {
  .input-content {
    min-height: 56px;
    padding: 10px 12px;
  }

  .input-row {
    padding: 6px 10px 10px;
  }
}
</style>
