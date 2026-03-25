<script setup lang="ts">
const props = defineProps({
  error: Object as () => { statusCode: number, message: string },
})

const { t } = useLocale()

if (props.error?.statusCode === 404) {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div style="display:flex;align-items:center;justify-content:center;min-height:100dvh;background:var(--gj-bg);color:var(--gj-text);font-family:system-ui,sans-serif">
    <div style="text-align:center">
      <h1 style="font-size:64px;font-weight:700;margin:0">
        {{ error?.statusCode || 500 }}
      </h1>
      <p style="margin:12px 0 28px;color:var(--gj-muted)">
        {{ error?.statusCode === 404 ? t('error.notFound') : t('error.generic') }}
      </p>
      <button
        style="padding:10px 28px;border-radius:var(--gj-radius-md);border:1px solid var(--gj-border);background:var(--gj-elevated);color:var(--gj-text);cursor:pointer;font-size:14px;font-weight:600"
        @click="clearError({ redirect: '/' })"
      >
        {{ t('error.back') }}
      </button>
    </div>
  </div>
</template>
