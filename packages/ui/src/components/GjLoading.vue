<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'

const props = withDefaults(defineProps<{
  text?: string
  fullscreen?: boolean
}>(), {
  text: 'GoodJob.Guide',
})

watch(() => props.fullscreen, (fs) => {
  if (typeof document === 'undefined')
    return
  document.body.style.overflow = fs ? 'hidden' : ''
}, { immediate: true })

onBeforeUnmount(() => {
  if (typeof document === 'undefined')
    return
  if (props.fullscreen) {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <Transition name="gj-loading-fade">
    <div
      v-if="fullscreen"
      class="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style="background: var(--gj-bg); opacity: 0.85; backdrop-filter: blur(8px)"
    >
      <span class="gj-brand-wave inline-flex" aria-label="加载中">
        <span
          v-for="(char, i) in text.split('')"
          :key="i"
          class="gj-brand-wave-char inline-block text-xl font-semibold text-[var(--gj-primary)]"
          :style="{ animationDelay: `${i * 0.07}s` }"
        >{{ char === ' ' ? '\u00A0' : char }}</span>
      </span>
      <p v-if="$slots.hint" class="mt-2 text-xs text-[var(--gj-muted)]">
        <slot name="hint" />
      </p>
    </div>
    <div v-else class="flex items-center justify-center py-6">
      <span class="gj-brand-wave inline-flex" aria-label="加载中">
        <span
          v-for="(char, i) in text.split('')"
          :key="i"
          class="gj-brand-wave-char inline-block text-sm font-semibold text-[var(--gj-primary)]"
          :style="{ animationDelay: `${i * 0.07}s` }"
        >{{ char === ' ' ? '\u00A0' : char }}</span>
      </span>
    </div>
  </Transition>
</template>

<style scoped>
.gj-brand-wave {
  position: relative;
  overflow: hidden;
}

.gj-brand-wave::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.4) 50%,
    transparent 100%
  );
  width: 60%;
  animation: shimmer-sweep 2.4s ease-in-out infinite;
  pointer-events: none;
}

[data-theme='dark'] .gj-brand-wave::after {
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.15) 50%,
    transparent 100%
  );
}

@keyframes shimmer-sweep {
  0%   { transform: translateX(-150%); }
  100% { transform: translateX(350%); }
}

.gj-brand-wave-char {
  animation: brand-wave 1.4s ease-in-out infinite;
}

@keyframes brand-wave {
  0%, 100% {
    opacity: 0.3;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
    transform: translateY(-4px);
  }
  60% {
    opacity: 0.3;
    transform: translateY(0);
  }
}

.gj-loading-fade-enter-active {
  transition: opacity 200ms ease;
}
.gj-loading-fade-leave-active {
  transition: opacity 200ms ease;
}
.gj-loading-fade-enter-from,
.gj-loading-fade-leave-to {
  opacity: 0;
}
</style>
