<script setup lang="ts">
defineProps<{
  onlineCount: number
  expanded: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()
</script>

<template>
  <div class="member-sidebar" :class="{ 'member-sidebar--expanded': expanded }">
    <!-- Collapsed: thin strip -->
    <button v-if="!expanded" class="collapsed-strip" type="button" title="展开在线成员" @click="emit('toggle')">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" class="collapsed-icon">
        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
      </svg>
      <span class="collapsed-dot" />
      <span class="collapsed-count">{{ onlineCount }}</span>
    </button>

    <!-- Expanded: full panel -->
    <template v-else>
      <div class="sidebar-header">
        <span class="sidebar-title">在线成员</span>
        <button class="collapse-btn" type="button" title="收起" @click="emit('toggle')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      </div>

      <div class="sidebar-body">
        <div class="online-summary">
          <span class="online-dot" />
          <span class="online-label">共 <strong>{{ onlineCount }}</strong> 人在线</span>
        </div>

        <div class="member-list-placeholder">
          <p class="placeholder-text">
            成员列表功能即将上线
          </p>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.member-sidebar {
  height: 100%;
  background: var(--gj-panel);
  border-left: 1px solid var(--gj-border);
  display: none;
  flex-direction: column;
  flex-shrink: 0;
  overflow: hidden;
  transition: width 0.2s ease;
  width: 40px;
}

@media (min-width: 768px) {
  .member-sidebar {
    display: flex;
  }
}

.member-sidebar--expanded {
  width: 220px;
}

/* ── Collapsed strip ─────────────────────────── */
.collapsed-strip {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 0;
  width: 100%;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--gj-muted);
  transition: background 0.12s, color 0.12s;
}

.collapsed-strip:hover {
  background: var(--gj-hover);
  color: var(--gj-text);
}

.collapsed-icon {
  flex-shrink: 0;
}

.collapsed-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--gj-success, #22c55e);
  flex-shrink: 0;
  animation: pulse-dot 2s ease-in-out infinite;
}

.collapsed-count {
  font-size: 11px;
  font-weight: 600;
  color: var(--gj-primary);
  line-height: 1;
}

/* ── Expanded header ─────────────────────────── */
.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--gj-divider);
  flex-shrink: 0;
}

.sidebar-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--gj-text);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.collapse-btn {
  background: none;
  border: none;
  color: var(--gj-muted);
  cursor: pointer;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--gj-radius-sm);
  transition: background 0.12s, color 0.12s;
  flex-shrink: 0;
  padding: 0;
}

.collapse-btn:hover {
  background: var(--gj-hover);
  color: var(--gj-text);
}

/* ── Expanded body ───────────────────────────── */
.sidebar-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.online-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: var(--gj-elevated);
  border-radius: var(--gj-radius-md);
}

.online-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--gj-success, #22c55e);
  flex-shrink: 0;
  animation: pulse-dot 2s ease-in-out infinite;
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; box-shadow: 0 0 0 0 color-mix(in srgb, var(--gj-success, #22c55e) 50%, transparent); }
  50% { opacity: 0.85; box-shadow: 0 0 0 4px transparent; }
}

.online-label {
  font-size: 13px;
  color: var(--gj-text);
}

.online-label strong {
  color: var(--gj-primary);
}

.member-list-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 0;
}

.placeholder-text {
  font-size: 12px;
  color: var(--gj-muted);
  text-align: center;
  margin: 0;
}
</style>
