<template>
  <li>
    <div 
      class="flex items-center gap-2 px-2 py-1 rounded cursor-pointer hover:bg-base-300"
      :class="{ 'bg-primary text-primary-content': selected }"
      @click="onSelect"
    >
      <span>{{ icon }}</span>
      <span class="truncate">{{ node.name }}</span>
    </div>
    <ul v-if="node.children && node.children.length" class="ml-4 mt-1 space-y-1">
      <FileTreeNodeItem
        v-for="c in node.children"
        :key="c.id"
        :node="c"
        :selectedPath="selectedPath"
        @select="$emit('select', $event)"
      />
    </ul>
  </li>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface FileNode {
  id: string
  name: string
  type: string
  path: string
  children?: FileNode[]
}

const props = defineProps<{ node: FileNode, selectedPath: string }>()
const emit = defineEmits(['select'])

const selected = computed(() => props.selectedPath === props.node.path)
const icon = computed(() => props.node.type === 'folder' ? '📁' : '📝')

const onSelect = () => emit('select', props.node.path)
</script>
