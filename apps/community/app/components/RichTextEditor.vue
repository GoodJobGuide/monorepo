<script setup lang="ts">
import CharacterCount from '@tiptap/extension-character-count'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import TaskItem from '@tiptap/extension-task-item'
import TaskList from '@tiptap/extension-task-list'
import StarterKit from '@tiptap/starter-kit'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import { BubbleMenu } from '@tiptap/vue-3/menus'
import { common, createLowlight } from 'lowlight'

const props = withDefaults(defineProps<{
  placeholder?: string
  uploadImage?: (file: File) => Promise<string>
}>(), {
  placeholder: undefined,
  uploadImage: undefined,
})

const model = defineModel<string>({ default: '' })

const CHARACTER_LIMIT = 50000

const { t } = useCommunityI18n()

const lowlight = createLowlight(common)

const imageUploading = ref(false)
const isPreview = ref(false)

function uploadAndInsertImage(file: File, view: { state: { schema: { nodes: Record<string, unknown> }, tr: { replaceSelectionWith: (node: any) => any } }, dispatch: (tr: any) => void }) {
  if (!props.uploadImage)
    return
  imageUploading.value = true
  void props.uploadImage(file)
    .then((url) => {
      const imageType = view.state.schema.nodes.image as { create: (attrs: Record<string, string>) => unknown } | undefined
      if (imageType) {
        const node = imageType.create({ src: url })
        const tr = view.state.tr.replaceSelectionWith(node)
        view.dispatch(tr)
      }
    })
    .catch(() => {})
    .finally(() => {
      imageUploading.value = false
    })
}

const editor = useEditor({
  content: model.value,
  extensions: [
    StarterKit.configure({
      codeBlock: false,
    }),
    Placeholder.configure({
      placeholder: props.placeholder ?? t('postEditor.contentPlaceholder' as any),
    }),
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        class: 'text-[var(--gj-primary)] underline',
      },
    }),
    Image.configure({
      HTMLAttributes: {
        class: 'max-w-full rounded-[var(--gj-radius-sm)] my-2',
      },
    }),
    CodeBlockLowlight.configure({
      lowlight,
    }),
    TaskList,
    TaskItem.configure({
      nested: true,
    }),
    Table.configure({
      resizable: false,
    }),
    TableRow,
    TableHeader,
    TableCell,
    CharacterCount.configure({
      limit: CHARACTER_LIMIT,
    }),
  ],
  editorProps: {
    handlePaste(view, event) {
      if (!props.uploadImage)
        return false
      const items = event.clipboardData?.items
      if (!items)
        return false
      for (const item of [...items]) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (file) {
            uploadAndInsertImage(file, view)
            return true
          }
        }
      }
      return false
    },
    handleDrop(view, event) {
      if (!props.uploadImage)
        return false
      const files = event.dataTransfer?.files
      if (!files?.length)
        return false
      for (const file of [...files]) {
        if (file.type.startsWith('image/')) {
          event.preventDefault()
          uploadAndInsertImage(file, view)
          return true
        }
      }
      return false
    },
  },
  onUpdate: ({ editor: e }) => {
    model.value = e.getHTML()
  },
})

// Sync external model changes to editor
watch(model, (val) => {
  if (editor.value && editor.value.getHTML() !== val) {
    editor.value.commands.setContent(val)
  }
})

// Character count
const charCount = computed(() => editor.value?.storage.characterCount?.characters() ?? 0)
const isNearLimit = computed(() => charCount.value >= CHARACTER_LIMIT * 0.9)
const isOverLimit = computed(() => charCount.value >= CHARACTER_LIMIT)

// Preview toggle
function togglePreview() {
  if (!editor.value)
    return
  isPreview.value = !isPreview.value
  editor.value.setEditable(!isPreview.value)
}

// Link dialog
const linkDialogOpen = ref(false)
const linkDialogUrl = ref('')
const imageDialogOpen = ref(false)
const imageDialogUrl = ref('')

function insertLink() {
  linkDialogUrl.value = ''
  linkDialogOpen.value = true
}

function confirmInsertLink() {
  const url = linkDialogUrl.value.trim()
  if (url && editor.value) {
    editor.value.chain().focus().setLink({ href: url }).run()
  }
  linkDialogOpen.value = false
}

function insertImage() {
  imageDialogUrl.value = ''
  imageDialogOpen.value = true
}

function confirmInsertImage() {
  const url = imageDialogUrl.value.trim()
  if (url && editor.value) {
    editor.value.chain().focus().setImage({ src: url }).run()
  }
  imageDialogOpen.value = false
}

// Bubble menu link
function toggleBubbleLink() {
  if (!editor.value)
    return
  if (editor.value.isActive('link')) {
    editor.value.chain().focus().unsetLink().run()
  }
  else {
    insertLink()
  }
}

// Table state
const isInTable = computed(() => editor.value?.isActive('table') ?? false)

function insertTable() {
  editor.value?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
}

onBeforeUnmount(() => {
  editor.value?.destroy()
})
</script>

<template>
  <div class="rich-text-editor overflow-hidden rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] transition-shadow focus-within:border-[var(--gj-primary)] focus-within:shadow-[0_0_0_2px_var(--gj-primary-lighter)]">
    <!-- Toolbar -->
    <div v-if="!isPreview" class="flex items-center gap-0.5 overflow-x-auto border-b border-[var(--gj-divider)] bg-[var(--gj-elevated)] px-3 py-2" style="white-space: nowrap;">
      <!-- Group 1: Inline formatting -->
      <button
        v-for="action in [
          { icon: 'fa-bold', cmd: () => editor?.chain().focus().toggleBold().run(), active: () => editor?.isActive('bold') },
          { icon: 'fa-italic', cmd: () => editor?.chain().focus().toggleItalic().run(), active: () => editor?.isActive('italic') },
          { icon: 'fa-strikethrough', cmd: () => editor?.chain().focus().toggleStrike().run(), active: () => editor?.isActive('strike') },
        ]"
        :key="action.icon"
        type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="action.active?.() ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="action.cmd()"
      >
        <i :class="`fa-solid ${action.icon}`" />
      </button>

      <!-- Separator -->
      <div class="mx-1 h-[18px] w-px shrink-0 bg-[var(--gj-divider)]" />

      <!-- Group 2: Headings -->
      <button
        v-for="level in [2, 3]"
        :key="level"
        type="button"
        class="flex h-7 shrink-0 items-center justify-center rounded px-1.5 text-[11px] font-semibold transition-colors"
        :class="editor?.isActive('heading', { level }) ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="editor?.chain().focus().toggleHeading({ level: level as 2 | 3 }).run()"
      >
        H{{ level }}
      </button>

      <!-- Separator -->
      <div class="mx-1 h-[18px] w-px shrink-0 bg-[var(--gj-divider)]" />

      <!-- Group 3: Lists -->
      <button
        type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="editor?.isActive('bulletList') ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="editor?.chain().focus().toggleBulletList().run()"
      >
        <i class="fa-solid fa-list-ul" />
      </button>
      <button
        type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="editor?.isActive('orderedList') ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="editor?.chain().focus().toggleOrderedList().run()"
      >
        <i class="fa-solid fa-list-ol" />
      </button>
      <button
        type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="editor?.isActive('taskList') ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="editor?.chain().focus().toggleTaskList().run()"
      >
        <i class="fa-solid fa-list-check" />
      </button>

      <!-- Separator -->
      <div class="mx-1 h-[18px] w-px shrink-0 bg-[var(--gj-divider)]" />

      <!-- Group 4: Block elements -->
      <button
        type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="editor?.isActive('blockquote') ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="editor?.chain().focus().toggleBlockquote().run()"
      >
        <i class="fa-solid fa-quote-left" />
      </button>
      <button
        type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="editor?.isActive('codeBlock') ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="editor?.chain().focus().toggleCodeBlock().run()"
      >
        <i class="fa-solid fa-code" />
      </button>
      <button
        type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
        @click="editor?.chain().focus().setHorizontalRule().run()"
      >
        <i class="fa-solid fa-minus" />
      </button>

      <!-- Separator -->
      <div class="mx-1 h-[18px] w-px shrink-0 bg-[var(--gj-divider)]" />

      <!-- Group 5: Insert -->
      <button
        type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
        @click="insertLink"
      >
        <i class="fa-solid fa-link" />
      </button>
      <button
        type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
        @click="insertImage"
      >
        <i class="fa-solid fa-image" />
      </button>
      <button
        type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="isInTable ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="insertTable"
      >
        <i class="fa-solid fa-table" />
      </button>

      <!-- Table operations (visible when cursor is inside a table) -->
      <template v-if="isInTable">
        <div class="mx-1 h-[18px] w-px shrink-0 bg-[var(--gj-divider)]" />
        <button
          v-for="action in [
            { icon: 'fa-arrow-down', cmd: () => editor?.chain().focus().addRowAfter().run(), title: t('richText.addRow' as any) },
            { icon: 'fa-arrow-right', cmd: () => editor?.chain().focus().addColumnAfter().run(), title: t('richText.addColumn' as any) },
            { icon: 'fa-delete-left', cmd: () => editor?.chain().focus().deleteRow().run(), title: t('richText.deleteRow' as any) },
            { icon: 'fa-xmark', cmd: () => editor?.chain().focus().deleteColumn().run(), title: t('richText.deleteColumn' as any) },
            { icon: 'fa-trash-can', cmd: () => editor?.chain().focus().deleteTable().run(), title: t('richText.deleteTable' as any) },
          ]"
          :key="action.icon"
          type="button"
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
          :title="action.title"
          @click="action.cmd()"
        >
          <i :class="`fa-solid ${action.icon}`" />
        </button>
      </template>

      <!-- Preview toggle (pushed to end) -->
      <div class="ml-auto shrink-0 pl-2">
        <button
          type="button"
          class="flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
          @click="togglePreview"
        >
          <i class="fa-solid fa-eye text-[10px]" />
          {{ t('richText.preview' as any) }}
        </button>
      </div>
    </div>

    <!-- Preview header -->
    <div v-if="isPreview" class="flex items-center justify-between border-b border-[var(--gj-border)] px-2 py-1.5">
      <span class="text-[11px] font-medium text-[var(--gj-muted)]">{{ t('richText.preview' as any) }}</span>
      <button
        type="button"
        class="flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
        @click="togglePreview"
      >
        <i class="fa-solid fa-pen-to-square text-[10px]" />
        {{ t('richText.edit' as any) }}
      </button>
    </div>

    <!-- TipTap editor -->
    <EditorContent
      :editor="editor"
      class="prose-editor px-3 py-2 text-sm text-[var(--gj-text)]"
      :class="isPreview ? 'prose-editor--preview' : ''"
    />

    <!-- Bubble menu for text selection -->
    <BubbleMenu
      v-if="editor && !isPreview"
      :editor="editor"
      :tippy-options="{ duration: 150 }"
      class="flex items-center gap-1 rounded-[var(--gj-radius-md)] bg-[var(--gj-panel)] p-1 shadow-[var(--gj-shadow-md)] border border-[var(--gj-border)]"
    >
      <button
        type="button"
        class="flex h-7 w-7 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="editor.isActive('bold') ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="editor.chain().focus().toggleBold().run()"
      >
        <i class="fa-solid fa-bold" />
      </button>
      <button
        type="button"
        class="flex h-7 w-7 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="editor.isActive('italic') ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="editor.chain().focus().toggleItalic().run()"
      >
        <i class="fa-solid fa-italic" />
      </button>
      <button
        type="button"
        class="flex h-7 w-7 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="editor.isActive('strike') ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="editor.chain().focus().toggleStrike().run()"
      >
        <i class="fa-solid fa-strikethrough" />
      </button>
      <div class="mx-0.5 h-4 w-px bg-[var(--gj-border)]" />
      <button
        type="button"
        class="flex h-7 w-7 items-center justify-center rounded-[var(--gj-radius-sm)] text-[12px] transition-colors"
        :class="editor.isActive('link') ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]'"
        @click="toggleBubbleLink"
      >
        <i class="fa-solid fa-link" />
      </button>
    </BubbleMenu>

    <!-- Character count -->
    <div class="flex justify-end border-t border-[var(--gj-border)] px-3 py-1">
      <span
        class="text-[11px]"
        :class="isOverLimit ? 'text-[var(--gj-danger)]' : isNearLimit ? 'text-[var(--gj-danger)]' : 'text-[var(--gj-muted)]'"
      >
        {{ charCount }} / {{ CHARACTER_LIMIT }}
      </span>
    </div>

    <!-- Link dialog -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="linkDialogOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-[var(--gj-mask)]" @click.self="linkDialogOpen = false">
          <div class="mx-4 w-full max-w-sm rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] p-4 shadow-[var(--gj-shadow-lg)]">
            <h4 class="mb-3 text-sm font-semibold text-[var(--gj-text)]">
              {{ t('richText.insertLink' as any) }}
            </h4>
            <input
              v-model="linkDialogUrl"
              type="url"
              placeholder="https://..."
              class="mb-3 w-full rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] px-3 py-2 text-sm text-[var(--gj-text)] outline-none"
              @keydown.enter="confirmInsertLink"
            >
            <div class="flex justify-end gap-2">
              <button type="button" class="rounded-[var(--gj-radius-sm)] px-3 py-1.5 text-xs text-[var(--gj-muted)]" @click="linkDialogOpen = false">
                {{ t('common.cancel' as any) }}
              </button>
              <button type="button" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-3 py-1.5 text-xs text-white" @click="confirmInsertLink">
                {{ t('common.confirm' as any) }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Image dialog -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="imageDialogOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-[var(--gj-mask)]" @click.self="imageDialogOpen = false">
          <div class="mx-4 w-full max-w-sm rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] p-4 shadow-[var(--gj-shadow-lg)]">
            <h4 class="mb-3 text-sm font-semibold text-[var(--gj-text)]">
              {{ t('richText.insertImage' as any) }}
            </h4>
            <input
              v-model="imageDialogUrl"
              type="url"
              placeholder="https://..."
              class="mb-3 w-full rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] px-3 py-2 text-sm text-[var(--gj-text)] outline-none"
              @keydown.enter="confirmInsertImage"
            >
            <div class="flex justify-end gap-2">
              <button type="button" class="rounded-[var(--gj-radius-sm)] px-3 py-1.5 text-xs text-[var(--gj-muted)]" @click="imageDialogOpen = false">
                {{ t('common.cancel' as any) }}
              </button>
              <button type="button" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-3 py-1.5 text-xs text-white" @click="confirmInsertImage">
                {{ t('common.confirm' as any) }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style>
.prose-editor .tiptap {
  outline: none;
  min-height: 200px;
  max-height: 500px;
  overflow-y: auto;
}

@media (max-width: 640px) {
  .prose-editor .tiptap {
    min-height: 150px;
  }
}

.prose-editor--preview .tiptap {
  cursor: default;
}

.prose-editor .tiptap p.is-editor-empty:first-child::before {
  color: var(--gj-muted);
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}

.prose-editor .tiptap h2 {
  font-size: 1.25em;
  font-weight: 700;
  margin: 0.75em 0 0.5em;
}

.prose-editor .tiptap h3 {
  font-size: 1.1em;
  font-weight: 600;
  margin: 0.75em 0 0.5em;
}

.prose-editor .tiptap p {
  margin: 0.5em 0;
  line-height: 1.7;
}

.prose-editor .tiptap ul,
.prose-editor .tiptap ol {
  padding-left: 1.5em;
  margin: 0.5em 0;
}

.prose-editor .tiptap li {
  margin: 0.25em 0;
}

.prose-editor .tiptap blockquote {
  border-left: 3px solid var(--gj-border);
  padding-left: 1em;
  margin: 0.5em 0;
  color: var(--gj-muted);
}

.prose-editor .tiptap pre {
  background: var(--gj-elevated, #f5f5f5);
  border-radius: var(--gj-radius-sm, 8px);
  padding: 0.75em 1em;
  margin: 0.5em 0;
  overflow-x: auto;
  font-size: 0.9em;
}

.prose-editor .tiptap code {
  background: var(--gj-chip, #eee);
  border-radius: 4px;
  padding: 0.15em 0.3em;
  font-size: 0.9em;
}

.prose-editor .tiptap pre code {
  background: none;
  padding: 0;
  border-radius: 0;
}

.prose-editor .tiptap img {
  max-width: 100%;
  border-radius: 8px;
  margin: 0.5em 0;
}

.prose-editor .tiptap a {
  color: var(--gj-primary);
  text-decoration: underline;
}

.prose-editor .tiptap hr {
  border: none;
  border-top: 1px solid var(--gj-border);
  margin: 1em 0;
}

/* Table styles */
.prose-editor .tiptap table {
  border-collapse: collapse;
  width: 100%;
  margin: 0.5em 0;
  overflow: hidden;
}

.prose-editor .tiptap th,
.prose-editor .tiptap td {
  border: 1px solid var(--gj-border);
  padding: 0.4em 0.65em;
  text-align: left;
  vertical-align: top;
  min-width: 80px;
  position: relative;
}

.prose-editor .tiptap th {
  background: var(--gj-elevated, #f5f5f5);
  font-weight: 600;
}

.prose-editor .tiptap td > p,
.prose-editor .tiptap th > p {
  margin: 0;
}

.prose-editor .tiptap .selectedCell::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--gj-primary-lighter, rgba(8, 154, 75, 0.08));
  pointer-events: none;
}

/* Task list styles */
.prose-editor .tiptap ul[data-type="taskList"] {
  list-style: none;
  padding-left: 0;
}

.prose-editor .tiptap ul[data-type="taskList"] li {
  display: flex;
  align-items: flex-start;
  gap: 0.5em;
  margin: 0.25em 0;
}

.prose-editor .tiptap ul[data-type="taskList"] li > label {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  margin-top: 0.25em;
}

.prose-editor .tiptap ul[data-type="taskList"] li > label input[type="checkbox"] {
  appearance: none;
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border: 2px solid var(--gj-border);
  border-radius: 3px;
  cursor: pointer;
  position: relative;
  transition: all 0.15s ease;
}

.prose-editor .tiptap ul[data-type="taskList"] li > label input[type="checkbox"]:checked {
  background-color: var(--gj-primary);
  border-color: var(--gj-primary);
}

.prose-editor .tiptap ul[data-type="taskList"] li > label input[type="checkbox"]:checked::after {
  content: '';
  position: absolute;
  left: 4px;
  top: 1px;
  width: 5px;
  height: 9px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.prose-editor .tiptap ul[data-type="taskList"] li > div {
  flex: 1;
}

.prose-editor .tiptap ul[data-type="taskList"] li[data-checked="true"] > div > p {
  text-decoration: line-through;
  color: var(--gj-muted);
}
</style>
