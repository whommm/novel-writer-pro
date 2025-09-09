<template>
  <div class="h-full flex flex-col">
    <div class="h-10 px-3 border-b border-base-300 flex items-center justify-between">
      <h3 class="font-semibold text-sm">预览</h3>
      <button class="btn btn-xs" @click="printPage">导出</button>
    </div>
    <div class="flex-1 overflow-auto p-4">
      <article class="prose max-w-none" v-html="html"></article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { marked } from 'marked'

const props = defineProps<{ content: string }>()
const html = computed(() => marked.parse(props.content || ''))

const printPage = () => window.print()
</script>
