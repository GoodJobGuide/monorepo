<script setup lang="ts">
import type { ChannelIdentity } from '@/types'
import { computed, ref } from 'vue'

const props = defineProps<{
  identity: ChannelIdentity | null
  showSelector: boolean
  username: string
  avatar: string | null
}>()

const emit = defineEmits<{
  selectMode: [mode: 'public' | 'anonymous']
  switchMode: []
  closeSelector: []
}>()

const showConfirm = ref(false)
const isSwitching = ref(false)

const targetMode = () => props.identity?.mode === 'public' ? 'anonymous' : 'public'

// 公开模式头像：有真实头像则用，否则返回 null（由模板渲染文字头像）
const publicAvatarSrc = computed<string | null>(() => {
  return props.avatar ?? null
})

// 文字头像：取 username 的第一个字符
const avatarInitial = computed(() => {
  return props.username?.charAt(0) ?? '?'
})

function openConfirm() {
  showConfirm.value = true
}

function cancelConfirm() {
  showConfirm.value = false
}

async function confirmSwitch() {
  isSwitching.value = true
  emit('switchMode')
  showConfirm.value = false
  setTimeout(() => {
    isSwitching.value = false
  }, 400)
}

function selectMode(mode: 'public' | 'anonymous') {
  emit('selectMode', mode)
}
</script>

<template>
  <!-- A) Mode Selector Dialog (first time) -->
  <Teleport to="body">
    <Transition name="identity-fade">
      <div v-if="showSelector" class="mode-selector-overlay" @click.self="emit('closeSelector')">
        <div class="mode-selector-dialog">
          <h2 class="selector-title">
            选择你的发言身份
          </h2>
          <p class="selector-subtitle">
            进入频道前请选择你希望使用的身份
          </p>

          <div class="mode-cards">
            <!-- Public identity card -->
            <button class="mode-card" type="button" @click="selectMode('public')">
              <div class="mode-card-avatar">
                <img v-if="publicAvatarSrc" :src="publicAvatarSrc" :alt="username" class="avatar-img">
                <span v-else class="avatar-initial">{{ avatarInitial }}</span>
              </div>
              <div class="mode-card-body">
                <div class="mode-card-name">
                  {{ username }}
                </div>
                <div class="mode-card-label">
                  公开身份
                </div>
                <p class="mode-card-desc">
                  使用真实身份发言，其他成员可以看到你的头像和昵称
                </p>
              </div>
              <div class="mode-card-check">
                <span class="check-icon">→</span>
              </div>
            </button>

            <!-- Anonymous identity card -->
            <button class="mode-card mode-card--anon" type="button" @click="selectMode('anonymous')">
              <div class="mode-card-avatar">
                <img
                  src="https://api.dicebear.com/7.x/bottts-neutral/svg?seed=preview"
                  alt="匿名头像"
                  class="avatar-img"
                >
              </div>
              <div class="mode-card-body">
                <div class="mode-card-name">
                  ???
                </div>
                <div class="mode-card-label mode-card-label--anon">
                  匿名身份
                </div>
                <p class="mode-card-desc">
                  使用随机生成的匿名身份发言，其他成员无法识别你
                </p>
              </div>
              <div class="mode-card-check">
                <span class="check-icon">→</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- B) Identity Indicator (for InputBar toolbar) -->
  <div v-if="identity && !showSelector" class="identity-indicator">
    <button
      class="identity-pill"
      :class="{ 'identity-pill--anon': identity.mode === 'anonymous', 'identity-pill--flip': isSwitching }"
      type="button"
      @click="openConfirm"
    >
      <!-- Public mode -->
      <template v-if="identity.mode === 'public'">
        <span class="pill-avatar">
          <img v-if="publicAvatarSrc" :src="publicAvatarSrc" :alt="username" class="pill-avatar-img">
          <span v-else class="pill-avatar-initial">{{ avatarInitial }}</span>
        </span>
        <span class="pill-name">{{ username }}</span>
      </template>
      <!-- Anonymous mode -->
      <template v-else>
        <span class="pill-mask">🎭</span>
        <span class="pill-name">{{ identity.anonymousName ?? '匿名用户' }}</span>
      </template>
      <span class="pill-chevron">⌄</span>
    </button>

    <!-- Switch confirmation overlay -->
    <Transition name="identity-fade">
      <div v-if="showConfirm" class="switch-overlay" @click.self="cancelConfirm">
        <div class="switch-dialog">
          <p class="popover-title">
            切换到{{ targetMode() === 'anonymous' ? '匿名' : '公开' }}身份？
          </p>
          <p class="popover-warning">
            切换后新消息将以新身份发送，历史消息身份不变
          </p>
          <div class="popover-actions">
            <button class="popover-btn popover-btn--cancel" type="button" @click="cancelConfirm">
              取消
            </button>
            <button class="popover-btn popover-btn--confirm" type="button" @click="confirmSwitch">
              确认切换
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* ── Mode Selector Overlay ──────────────────────────────────────────────── */
.mode-selector-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--gj-space-lg);
}

.mode-selector-dialog {
  background: var(--gj-panel);
  border-radius: var(--gj-radius-lg);
  padding: var(--gj-space-2xl);
  width: 100%;
  max-width: 480px;
  box-shadow: var(--gj-shadow-lg);
}

.selector-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--gj-text);
  margin: 0 0 var(--gj-space-xs);
  text-align: center;
}

.selector-subtitle {
  font-size: 13px;
  color: var(--gj-muted);
  margin: 0 0 var(--gj-space-xl);
  text-align: center;
}

.mode-cards {
  display: flex;
  flex-direction: column;
  gap: var(--gj-space-md);
}

.mode-card {
  display: flex;
  align-items: center;
  gap: var(--gj-space-md);
  padding: var(--gj-space-md) var(--gj-space-lg);
  background: var(--gj-bg);
  border: 2px solid var(--gj-border);
  border-radius: var(--gj-radius-md);
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
  text-align: left;
  width: 100%;
}

.mode-card:hover {
  border-color: var(--gj-primary);
  box-shadow: var(--gj-shadow-md);
  transform: translateY(-1px);
}

.mode-card:active {
  transform: translateY(0);
}

.mode-card-avatar {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-initial {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gj-primary);
  color: #fff;
  font-size: 20px;
  font-weight: 600;
  border-radius: 50%;
}

.mode-card-body {
  flex: 1;
  min-width: 0;
}

.mode-card-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--gj-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mode-card-label {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: var(--gj-primary);
  background: color-mix(in srgb, var(--gj-primary) 12%, transparent);
  padding: 1px 6px;
  border-radius: var(--gj-radius-sm);
  margin: 3px 0 5px;
}

.mode-card-label--anon {
  color: var(--gj-muted);
  background: var(--gj-hover);
}

.mode-card-desc {
  font-size: 12px;
  color: var(--gj-muted);
  margin: 0;
  line-height: 1.5;
}

.mode-card-check {
  flex-shrink: 0;
  color: var(--gj-muted);
  font-size: 16px;
  opacity: 0.5;
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.mode-card:hover .mode-card-check {
  opacity: 1;
  transform: translateX(4px);
  color: var(--gj-primary);
}

/* ── Identity Indicator (Pill) ──────────────────────────────────────────── */
.identity-indicator {
  position: relative;
  display: inline-flex;
}

.identity-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px 4px 5px;
  background: var(--gj-elevated);
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-full);
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
  max-width: 140px;
  min-width: 0;
}

.identity-pill:hover {
  background: var(--gj-hover);
  border-color: var(--gj-primary);
}

.identity-pill--anon {
  border-color: color-mix(in srgb, var(--gj-muted) 40%, transparent);
}

.pill-avatar {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  overflow: hidden;
}

.pill-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pill-avatar-initial {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gj-primary);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  border-radius: 50%;
}

.pill-mask {
  font-size: 14px;
  flex-shrink: 0;
}

.pill-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--gj-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
}

.pill-chevron {
  font-size: 12px;
  color: var(--gj-muted);
  flex-shrink: 0;
  line-height: 1;
}

/* Flip animation on switch */
.identity-pill--flip {
  animation: pill-flip 0.4s ease;
}

@keyframes pill-flip {
  0% { transform: rotateY(0deg); }
  50% { transform: rotateY(90deg); opacity: 0.3; }
  100% { transform: rotateY(0deg); opacity: 1; }
}

/* ── Switch Confirmation Overlay ────────────────────────────────────────── */
.switch-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--gj-space-lg);
}

.switch-dialog {
  background: var(--gj-elevated);
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-md);
  padding: var(--gj-space-lg);
  width: 260px;
  box-shadow: var(--gj-shadow-lg);
}

.popover-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--gj-text);
  margin: 0 0 var(--gj-space-xs);
}

.popover-warning {
  font-size: 11px;
  color: var(--gj-muted);
  margin: 0 0 var(--gj-space-md);
  line-height: 1.5;
}

.popover-actions {
  display: flex;
  gap: var(--gj-space-xs);
}

.popover-btn {
  flex: 1;
  padding: 5px 8px;
  border-radius: var(--gj-radius-sm);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease, opacity 0.15s ease;
  border: none;
}

.popover-btn--cancel {
  background: var(--gj-hover);
  color: var(--gj-muted);
}

.popover-btn--cancel:hover {
  background: var(--gj-border);
}

.popover-btn--confirm {
  background: var(--gj-primary);
  color: #fff;
}

.popover-btn--confirm:hover {
  opacity: 0.88;
}

/* ── Transition Animations ──────────────────────────────────────────────── */
.identity-fade-enter-active,
.identity-fade-leave-active {
  transition: opacity 0.25s ease;
}

.identity-fade-enter-active .mode-selector-dialog,
.identity-fade-leave-active .mode-selector-dialog {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.identity-fade-enter-from {
  opacity: 0;
}

.identity-fade-enter-from .mode-selector-dialog {
  opacity: 0;
  transform: scale(0.93);
}

.identity-fade-leave-to {
  opacity: 0;
}

.identity-fade-leave-to .mode-selector-dialog {
  opacity: 0;
  transform: scale(0.93);
}

/* ── Responsive ─────────────────────────────────────────────────────────── */
@media (max-width: 480px) {
  .mode-selector-overlay {
    align-items: flex-end;
    padding: 0;
  }

  .mode-selector-dialog {
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    max-width: 100%;
  }
}
</style>
