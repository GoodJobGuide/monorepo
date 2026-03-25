<script setup lang="ts">
defineProps<{
  disabled?: boolean
}>()
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="model"
    :disabled="disabled"
    class="gj-toggle"
    :class="{ 'gj-toggle--on': model, 'gj-toggle--disabled': disabled }"
    @click="model = !model"
  >
    <span class="gj-toggle__thumb" />
  </button>
</template>

<style scoped>
.gj-toggle {
  position: relative;
  width: 36px;
  height: 20px;
  border-radius: var(--gj-radius-full);
  background: var(--gj-chip);
  border: none;
  cursor: pointer;
  transition: background-color 0.2s ease;
  flex-shrink: 0;
}

.gj-toggle__thumb {
  position: absolute;
  width: 16px;
  height: 16px;
  background: var(--gj-panel);
  border-radius: var(--gj-radius-full);
  top: 2px;
  left: 2px;
  transition: transform 0.2s ease;
  box-shadow: var(--gj-shadow-sm);
}

.gj-toggle--on {
  background: var(--gj-primary);
}

.gj-toggle--on .gj-toggle__thumb {
  transform: translateX(16px);
}

.gj-toggle--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
