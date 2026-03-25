<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

interface Member {
  identityId: string
  name: string
  mode: string
  avatar: string | null
}

const props = defineProps<{
  members: Member[]
  query: string
  visible: boolean
}>()

const emit = defineEmits<{
  select: [member: Member]
  close: []
}>()

// ── Filtering ────────────────────────────────────────────────────────────────

const MAX_VISIBLE = 5

const filtered = computed(() => {
  const q = props.query.toLowerCase()
  if (!q)
    return props.members.slice(0, MAX_VISIBLE)
  return props.members
    .filter(m => m.name.toLowerCase().includes(q))
    .slice(0, MAX_VISIBLE)
})

// ── Keyboard navigation ──────────────────────────────────────────────────────

const activeIndex = ref(0)

watch(() => filtered.value, () => {
  activeIndex.value = 0
})

watch(() => props.query, () => {
  activeIndex.value = 0
})

function onKeydown(e: KeyboardEvent) {
  if (!props.visible)
    return

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % filtered.value.length
  }
  else if (e.key === 'ArrowUp') {
    e.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + filtered.value.length) % filtered.value.length
  }
  else if (e.key === 'Enter') {
    e.preventDefault()
    const member = filtered.value[activeIndex.value]
    if (member)
      selectMember(member)
  }
  else if (e.key === 'Escape') {
    emit('close')
  }
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
})

// ── Actions ──────────────────────────────────────────────────────────────────

function selectMember(member: Member) {
  emit('select', member)
}

// ── Avatar fallback ──────────────────────────────────────────────────────────

function getInitials(name: string): string {
  return name.slice(0, 1).toUpperCase()
}
</script>

<template>
  <Transition name="mention-fade">
    <div v-if="visible && filtered.length > 0" class="mention-popup">
      <div
        v-for="(member, idx) in filtered"
        :key="member.identityId"
        class="mention-item"
        :class="{ 'mention-item--active': idx === activeIndex }"
        @mouseenter="activeIndex = idx"
        @click="selectMember(member)"
      >
        <!-- Avatar -->
        <div class="member-avatar">
          <img
            v-if="member.avatar"
            :src="member.avatar"
            :alt="member.name"
            class="avatar-img"
          >
          <div v-else class="avatar-fallback">
            {{ getInitials(member.name) }}
          </div>
        </div>

        <!-- Info -->
        <div class="member-info">
          <span class="member-name">{{ member.name }}</span>
          <span class="member-badge" :class="member.mode === 'anonymous' ? 'badge--anon' : 'badge--public'">
            {{ member.mode === 'anonymous' ? '匿名' : '公开' }}
          </span>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.mention-popup {
  background: var(--gj-elevated);
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-md);
  box-shadow: var(--gj-shadow-lg);
  overflow-y: auto;
  max-height: 220px;
  min-width: 200px;
}

.mention-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  cursor: pointer;
  transition: background 0.1s;
}

.mention-item:hover,
.mention-item--active {
  background: var(--gj-hover);
}

.member-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-fallback {
  width: 100%;
  height: 100%;
  background: var(--gj-primary);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.member-info {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.member-name {
  font-size: 13px;
  color: var(--gj-text);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.member-badge {
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 999px;
  flex-shrink: 0;
  font-weight: 500;
}

.badge--public {
  background: rgba(8, 154, 75, 0.12);
  color: var(--gj-primary);
}

.badge--anon {
  background: var(--gj-hover);
  color: var(--gj-muted);
}

.mention-fade-enter-active,
.mention-fade-leave-active {
  transition: opacity 0.12s, transform 0.12s;
}

.mention-fade-enter-from,
.mention-fade-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
</style>
