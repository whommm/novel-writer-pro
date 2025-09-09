<template>
  <div class="h-screen flex flex-col bg-base-100">
    <AppHeader />
    <div class="flex flex-1 overflow-hidden">
      <div class="w-64 bg-base-200 border-r border-base-300">
        <FileTree />
      </div>
      <div class="flex-1 flex flex-col">
        <Editor />
      </div>
      <div class="w-96 bg-base-100 border-l border-base-300 hidden md:block">
        <Preview :content="previewContent" />
      </div>
    </div>
    <!-- AI -->
    <AITrigger />
    <AIAssistant />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AppHeader from './components/layout/AppHeader.vue'
import FileTree from './components/layout/FileTree.vue'
import Editor from './components/layout/Editor.vue'
import Preview from './components/layout/Preview.vue'
import AITrigger from './components/ai/AITrigger.vue'
import AIAssistant from './components/ai/AIAssistant.vue'
import { useFileStore } from './stores/fileStore'

const fileStore = useFileStore()
const previewContent = computed(() => fileStore.currentContent)
</script>
