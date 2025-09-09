<template>
  <div class="ai-trigger">
    <button class="ai-trigger-btn" :class="{ active: isVisible }" @click="toggle" title="AI写作助手 (Ctrl+/)">
      <span>🤖</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useAIStore } from '../../stores/aiStore'

const ai = useAIStore()
const isVisible = ai.isVisible

const toggle = () => ai.setVisible(!ai.isVisible)

const handleKeydown = (e: KeyboardEvent) => {
  if (e.ctrlKey && e.key === '/') {
    e.preventDefault()
    toggle()
  }
}

onMounted(() => document.addEventListener('keydown', handleKeydown))
onUnmounted(() => document.removeEventListener('keydown', handleKeydown))
</script>

<style scoped>
.ai-trigger { position: fixed; right: 24px; bottom: 24px; z-index: 1000; }
.ai-trigger-btn { width: 56px; height: 56px; border-radius: 50%; border: none; cursor: pointer; font-size: 22px; background: linear-gradient(135deg,#667eea,#764ba2); color:#fff; box-shadow: 0 8px 20px rgba(0,0,0,.2); }
.ai-trigger-btn.active { background: linear-gradient(135deg,#f093fb,#f5576c); }
</style>
