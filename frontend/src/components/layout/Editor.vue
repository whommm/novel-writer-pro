<template>
  <div class="h-full flex flex-col">
    <div class="p-2 border-b border-base-300 flex items-center gap-2">
      <button class="btn btn-sm" @click="save" :disabled="saving || !currentFile">
        {{ saving ? '保存中…' : '保存' }}
      </button>
      <span v-if="currentFile" class="text-sm opacity-70 truncate">{{ currentFile.path }}</span>
      <span v-else class="text-sm opacity-70">未选择文件</span>
    </div>
    <div ref="editorRoot" class="flex-1 overflow-auto editor-root"></div>
  </div>
  
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useFileStore } from '../../stores/fileStore'
import { EditorView, lineNumbers } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { markdown } from '@codemirror/lang-markdown'
import { oneDark } from '@codemirror/theme-one-dark'

const store = useFileStore()
const currentFile = computed(() => store.currentFile)
const saving = ref(false)

const editorRoot = ref<HTMLElement | null>(null)
let view: EditorView | null = null

const buildState = (doc: string) => EditorState.create({
  doc,
  extensions: [
    lineNumbers(),
    markdown(),
    oneDark,
    EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const text = update.state.doc.toString()
        store.setCurrentContent(text)
      }
    }),
    EditorView.editable.of(true),
  ],
})

onMounted(async () => {
  // 初次载入当前文件内容
  if (currentFile.value) {
    await store.loadContent(currentFile.value.path)
  }
  view = new EditorView({
    state: buildState(store.currentContent || ''),
    parent: editorRoot.value as HTMLElement,
  })
})

onBeforeUnmount(() => {
  if (view) {
    view.destroy()
    view = null
  }
})

// 当切换文件或外部内容变化时，同步到编辑器
watch(() => store.currentContent, (val) => {
  if (!view) return
  const current = view.state.doc.toString()
  if (val !== current) {
    view.setState(buildState(val || ''))
  }
})

watch(currentFile, async () => {
  if (!currentFile.value) return
  await store.loadContent(currentFile.value.path)
})

const save = async () => {
  if (!currentFile.value) return
  saving.value = true
  try {
    await store.saveCurrent()
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.editor-root :deep(.cm-editor) {
  height: 100%;
}
.editor-root {
  font-size: 14px;
}
</style>
