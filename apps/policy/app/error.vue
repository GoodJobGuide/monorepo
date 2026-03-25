<script setup lang="ts">
const props = defineProps({
  error: Object as () => { statusCode: number, message: string },
})

function goHome() {
  clearError({ redirect: '/' })
}

if (props.error?.statusCode === 404) {
  goHome()
}
</script>

<template>
  <div class="error-page">
    <div class="error-content">
      <h1 class="error-code">
        {{ error?.statusCode || 500 }}
      </h1>
      <p class="error-message">
        {{ error?.statusCode === 404 ? '页面不存在' : '出了点问题' }}
      </p>
      <button class="error-btn" @click="goHome">
        返回首页
      </button>
    </div>
  </div>
</template>

<style scoped>
.error-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--gj-bg);
  color: var(--gj-text);
}

.error-content {
  text-align: center;
}

.error-code {
  font-size: 64px;
  font-weight: 700;
  margin: 0;
}

.error-message {
  margin: 12px 0 28px;
  font-size: 16px;
  color: var(--gj-muted);
}

.error-btn {
  padding: 10px 28px;
  border-radius: var(--gj-radius-md);
  border: 1px solid var(--gj-border);
  background: var(--gj-elevated);
  color: var(--gj-text);
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: background-color 0.15s, border-color 0.15s;
}

.error-btn:hover {
  background: var(--gj-hover);
}
</style>
