<script setup lang="ts">
withDefaults(defineProps<{
  danger?: boolean
  disabled?: boolean
  icon?: string
}>(), {
  danger: false,
  disabled: false,
  icon: undefined,
})

const emit = defineEmits<{
  click: []
}>()
</script>

<template>
  <button
    type="button"
    role="menuitem"
    class="gj-dropdown-item"
    :class="{
      'gj-dropdown-item--danger': danger,
      'gj-dropdown-item--disabled': disabled,
    }"
    :disabled="disabled"
    :tabindex="disabled ? -1 : 0"
    @click="!disabled && emit('click')"
  >
    <i
      v-if="icon"
      :class="icon"
      class="gj-dropdown-item__icon"
    />
    <slot />
  </button>
</template>

<style scoped>
.gj-dropdown-item {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: none;
  background: transparent;
  color: var(--gj-text);
  font-size: 13px;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease;
  outline: none;
}

.gj-dropdown-item:hover,
.gj-dropdown-item:focus-visible {
  background: var(--gj-hover);
}

.gj-dropdown-item:active {
  background: var(--gj-chip);
}

.gj-dropdown-item--danger {
  color: var(--gj-danger);
}

.gj-dropdown-item--danger:hover,
.gj-dropdown-item--danger:focus-visible {
  background: var(--gj-danger-light);
  color: var(--gj-danger);
}

.gj-dropdown-item--disabled {
  opacity: 0.4;
  cursor: not-allowed;
  pointer-events: none;
}

.gj-dropdown-item__icon {
  width: 16px;
  text-align: center;
  font-size: 12px;
  flex-shrink: 0;
}

.gj-dropdown-item:not(.gj-dropdown-item--danger) .gj-dropdown-item__icon {
  color: var(--gj-muted);
}
</style>
