<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

const emit = defineEmits<{
  select: [emoji: string]
}>()

// ── Emoji data ──────────────────────────────────────────────────────────────

const CATEGORIES: Array<{ label: string, emojis: string[] }> = [
  {
    label: '表情',
    emojis: [
      '😀',
      '😃',
      '😄',
      '😁',
      '😆',
      '😅',
      '😂',
      '🤣',
      '😊',
      '😇',
      '🙂',
      '🙃',
      '😉',
      '😌',
      '😍',
      '🥰',
      '😘',
      '😗',
      '😙',
      '😚',
      '😋',
      '😛',
      '😝',
      '😜',
      '🤪',
      '🤨',
      '🧐',
      '🤓',
      '😎',
      '🥸',
      '😏',
      '😒',
      '😞',
      '😔',
      '😟',
      '😕',
      '🙁',
      '☹️',
      '😣',
      '😖',
      '😫',
      '😩',
      '🥺',
      '😢',
      '😭',
      '😤',
      '😠',
      '😡',
      '🤬',
      '😈',
    ],
  },
  {
    label: '手势',
    emojis: [
      '👍',
      '👎',
      '👊',
      '✊',
      '🤛',
      '🤜',
      '🤞',
      '✌️',
      '🤟',
      '🤘',
      '👌',
      '🤌',
      '🤏',
      '👈',
      '👉',
      '👆',
      '👇',
      '☝️',
      '✋',
      '🤚',
      '🖐️',
      '💪',
      '🫶',
      '🙌',
      '👏',
      '🤝',
      '🙏',
      '✍️',
      '💅',
      '🫵',
    ],
  },
  {
    label: '自然',
    emojis: [
      '🐶',
      '🐱',
      '🐭',
      '🐹',
      '🐰',
      '🦊',
      '🐻',
      '🐼',
      '🐨',
      '🐯',
      '🌸',
      '🌺',
      '🌻',
      '🌷',
      '🌹',
      '🍀',
      '🌿',
      '🌱',
      '🌳',
      '🌲',
      '☀️',
      '🌤️',
      '⛅',
      '🌧️',
      '⛈️',
      '🌈',
      '❄️',
      '🔥',
      '💧',
      '🌊',
    ],
  },
  {
    label: '食物',
    emojis: [
      '🍎',
      '🍊',
      '🍋',
      '🍇',
      '🍓',
      '🍑',
      '🍒',
      '🍌',
      '🍉',
      '🥝',
      '🍕',
      '🍔',
      '🌮',
      '🌯',
      '🥗',
      '🍜',
      '🍣',
      '🍱',
      '🍛',
      '🍲',
      '☕',
      '🧋',
      '🍵',
      '🧃',
      '🥤',
      '🍺',
      '🍷',
      '🥂',
      '🎂',
      '🍰',
    ],
  },
  {
    label: '活动',
    emojis: [
      '⚽',
      '🏀',
      '🏈',
      '⚾',
      '🎾',
      '🏐',
      '🏉',
      '🎱',
      '🏓',
      '🏸',
      '🎮',
      '🎲',
      '🎯',
      '🎳',
      '🎪',
      '🎭',
      '🎨',
      '🎬',
      '🎤',
      '🎵',
      '🏆',
      '🥇',
      '🥈',
      '🥉',
      '🎖️',
      '🏅',
      '🎗️',
      '🎀',
      '🎁',
      '🎉',
    ],
  },
  {
    label: '物品',
    emojis: [
      '💻',
      '📱',
      '⌨️',
      '🖥️',
      '📷',
      '📸',
      '📹',
      '🎥',
      '📞',
      '☎️',
      '📚',
      '📖',
      '📝',
      '✏️',
      '🖊️',
      '📌',
      '📍',
      '🗂️',
      '📅',
      '🗓️',
      '💡',
      '🔦',
      '🕯️',
      '🔑',
      '🗝️',
      '🔒',
      '🔓',
      '🔧',
      '🔨',
      '⚙️',
      '❤️',
      '🧡',
      '💛',
      '💚',
      '💙',
      '💜',
      '🖤',
      '🤍',
      '💯',
      '✨',
    ],
  },
]

// ── Recent emojis ───────────────────────────────────────────────────────────

const STORAGE_KEY = 'chat:recent-emojis'
const MAX_RECENT = 6

const recentEmojis = ref<string[]>([])

onMounted(() => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored)
      recentEmojis.value = JSON.parse(stored) as string[]
  }
  catch {}
})

function saveRecent(emoji: string) {
  const list = [emoji, ...recentEmojis.value.filter(e => e !== emoji)].slice(0, MAX_RECENT)
  recentEmojis.value = list
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  }
  catch {}
}

// ── Search ──────────────────────────────────────────────────────────────────

const searchQuery = ref('')

const allEmojis = CATEGORIES.flatMap(c => c.emojis)

const filteredCategories = computed(() => {
  const q = searchQuery.value.trim()
  if (!q)
    return CATEGORIES

  const matches = allEmojis.filter(e => e.includes(q))
  if (matches.length === 0)
    return []
  return [{ label: '搜索结果', emojis: matches }]
})

// ── Select ──────────────────────────────────────────────────────────────────

function select(emoji: string) {
  saveRecent(emoji)
  emit('select', emoji)
}
</script>

<template>
  <div class="emoji-picker">
    <!-- Search -->
    <div class="search-row">
      <input
        v-model="searchQuery"
        class="search-input"
        placeholder="搜索表情..."
        type="text"
      >
    </div>

    <!-- Recent emojis -->
    <div v-if="recentEmojis.length > 0 && !searchQuery" class="emoji-section">
      <div class="section-label">
        最近使用
      </div>
      <div class="emoji-grid">
        <button
          v-for="emoji in recentEmojis"
          :key="`recent-${emoji}`"
          class="emoji-btn"
          type="button"
          @click="select(emoji)"
        >
          {{ emoji }}
        </button>
      </div>
    </div>

    <!-- Categories -->
    <div class="categories-scroll">
      <div
        v-for="cat in filteredCategories"
        :key="cat.label"
        class="emoji-section"
      >
        <div class="section-label">
          {{ cat.label }}
        </div>
        <div class="emoji-grid">
          <button
            v-for="emoji in cat.emojis"
            :key="emoji"
            class="emoji-btn"
            type="button"
            @click="select(emoji)"
          >
            {{ emoji }}
          </button>
        </div>
      </div>

      <div v-if="filteredCategories.length === 0" class="empty-hint">
        未找到相关表情
      </div>
    </div>
  </div>
</template>

<style scoped>
.emoji-picker {
  width: 280px;
  background: var(--gj-elevated);
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-md);
  box-shadow: var(--gj-shadow-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  max-height: 340px;
}

.search-row {
  padding: 8px 10px 6px;
  border-bottom: 1px solid var(--gj-divider);
  flex-shrink: 0;
}

.search-input {
  width: 100%;
  box-sizing: border-box;
  padding: 4px 8px;
  background: var(--gj-panel);
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-sm);
  color: var(--gj-text);
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s;
}

.search-input:focus {
  border-color: var(--gj-primary);
}

.search-input::placeholder {
  color: var(--gj-muted);
}

.categories-scroll {
  overflow-y: auto;
  flex: 1;
  padding-bottom: 6px;
}

.emoji-section {
  padding: 6px 8px 2px;
}

.section-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--gj-muted);
  margin-bottom: 4px;
  padding-left: 2px;
}

.emoji-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
}

.emoji-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: var(--gj-radius-sm);
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.12s;
  line-height: 1;
  padding: 0;
}

.emoji-btn:hover {
  background: var(--gj-hover);
}

.empty-hint {
  text-align: center;
  color: var(--gj-muted);
  font-size: 13px;
  padding: 24px 0;
}
</style>
