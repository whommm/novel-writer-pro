<template>
  <div class="h-full flex flex-col">
    <div class="p-2 border-b border-base-300 flex items-center justify-between">
      <h3 class="font-semibold text-sm">项目文件</h3>
      <button class="btn btn-xs" @click="createFile">新建</button>
    </div>
    <div class="flex-1 overflow-auto p-2 text-sm">
      <div v-if="!tree || tree.length === 0" class="text-base-content/60">暂无文件</div>
      <ul v-else class="space-y-1">
        <FileNodeItem 
          v-for="n in tree" 
          :key="n.id"
          :node="n"
          :selectedPath="currentFile?.path || ''"
          @select="onSelect"
        />
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useFileStore } from '../../stores/fileStore'
import FileNodeItem from './FileTreeNodeItem.vue'

const store = useFileStore()
const tree = computed(() => store.fileTree)
const currentFile = computed(() => store.currentFile)

const onSelect = (path: string) => {
  store.selectByPath(path)
}

const createFile = async () => {
  await store.createMarkdown()
}

onMounted(() => {
  store.ensureDefaultProject()
})
</script>
