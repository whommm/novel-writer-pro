<template>
  <div class="ai-assistant" :class="{ visible: ai.isVisible }">
    <div class="ai-panel">
      <div class="ai-header">
        <div class="flex items-center gap-2">
          <div class="ai-avatar">🤖</div>
          <div>
            <h3 class="font-semibold">AI写作助手</h3>
            <p class="text-xs text-base-content/70">按 Ctrl+/ 唤出与隐藏</p>
          </div>
        </div>
        <button class="btn btn-xs" @click="ai.setVisible(false)">关闭</button>
      </div>

      <div class="conversation" ref="convRef">
        <div v-for="m in ai.messages" :key="m.id" class="message" :class="m.role">
          <div class="bubble">
            <div class="text" v-html="format(m.content)"></div>
            <div class="time">{{ time(m.timestamp) }}</div>
          </div>
        </div>
        <div v-if="ai.isProcessing" class="message assistant"><div class="bubble">AI 正在思考…</div></div>
      </div>

      <div class="input">
        <textarea v-model="text" rows="3" class="textarea textarea-bordered w-full" placeholder="向 AI 提问…" @keydown="onKey"></textarea>
        <div class="actions">
          <button class="btn btn-primary btn-sm" :disabled="!text.trim() || ai.isProcessing" @click="send">发送</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useAIStore } from '../../stores/aiStore'
import { useFileStore } from '../../stores/fileStore'

const ai = useAIStore()
const files = useFileStore()
const text = ref('')
const convRef = ref<HTMLElement | null>(null)

const scrollBottom = async () => {
  await nextTick()
  if (convRef.value) convRef.value.scrollTop = convRef.value.scrollHeight
}

watch(() => ai.messages.length, scrollBottom)

const send = async () => {
  const msg = text.value.trim()
  if (!msg) return
  ai.addMessage({ id: Date.now().toString(), role: 'user', content: msg, timestamp: new Date() })
  text.value = ''
  const context = {
    currentFile: files.currentFile?.name || '',
    projectStructure: files.fileTree,
    recentFiles: [],
  }
  try {
    const resp = await ai.send({ text: msg, context })
    ai.addMessage({ id: (Date.now()+1).toString(), role: 'assistant', content: resp, timestamp: new Date() })
  } catch (e: any) {
    ai.addMessage({ id: (Date.now()+2).toString(), role: 'assistant', content: 'AI 服务暂不可用。', timestamp: new Date() })
  }
}

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault(); send()
  }
}

const format = (s: string) => s.replace(/\n/g, '<br>')
const time = (d: Date) => new Date(d).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
</script>

<style scoped>
.ai-assistant { position: fixed; right: -420px; top:0; width: 420px; height: 100vh; background: rgba(255,255,255,.98); backdrop-filter: blur(8px); border-left: 1px solid rgba(0,0,0,.1); transition: right .25s ease; z-index: 999; }
.ai-assistant.visible { right: 0; }
.ai-panel { display: flex; height: 100%; flex-direction: column; }
.ai-header { height: 56px; display:flex; align-items:center; justify-content: space-between; padding: 0 12px; border-bottom: 1px solid rgba(0,0,0,.1); }
.ai-avatar { width: 28px; height: 28px; border-radius: 50%; display:flex; align-items:center; justify-content:center; background: linear-gradient(135deg,#667eea,#764ba2); color:#fff; }
.conversation { flex:1; overflow: auto; padding: 12px; display:flex; flex-direction: column; gap: 10px; }
.message { display:flex; }
.message.user { justify-content: flex-end; }
.bubble { max-width: 80%; padding: 8px 12px; border-radius: 14px; background: #f3f4f6; }
.message.user .bubble { background: #667eea; color:#fff; border-radius: 14px 14px 4px 14px; }
.message.assistant .bubble { background: #f3f4f6; color:#111827; border-radius: 14px 14px 14px 4px; }
.time { font-size: 10px; opacity:.6; margin-top:4px; }
.input { border-top: 1px solid rgba(0,0,0,.1); padding: 8px; display:flex; flex-direction: column; gap: 8px; }
</style>
