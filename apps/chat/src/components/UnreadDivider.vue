<script setup lang="ts">
// No props needed — purely decorative divider
</script>

<template>
  <div class="unread-divider" role="separator" aria-label="以下是未读消息">
    <div class="divider-line" />
    <span class="divider-label">以下是未读消息</span>
    <div class="divider-line" />
  </div>
</template>

<style scoped>
.unread-divider {
  display: flex;
  align-items: center;
  gap: var(--gj-space-sm);
  padding: var(--gj-space-xs) var(--gj-space-md);
  margin: var(--gj-space-xs) 0;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: var(--gj-divider);
}

.divider-label {
  font-size: 11px;
  color: var(--gj-muted);
  white-space: nowrap;
  padding: 2px var(--gj-space-sm);
  background: var(--chat-unread-badge-bg, color-mix(in srgb, var(--gj-primary) 12%, transparent));
  color: var(--gj-primary);
  border-radius: var(--gj-radius-full);
  font-weight: 500;
}
</style>
