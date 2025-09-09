import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { AIService } from '../services/aiService'

export interface AIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export const useAIStore = defineStore('ai', () => {
  const isVisible = ref(false)
  const isProcessing = ref(false)
  const messages = ref<AIMessage[]>([])

  const messageCount = computed(() => messages.value.length)

  const setVisible = (v: boolean) => { isVisible.value = v }
  const addMessage = (m: AIMessage) => { messages.value.push(m) }
  const clear = () => { messages.value = [] }

  const send = async (payload: {
    text: string
    context?: any
    type?: string
  }): Promise<string> => {
    isProcessing.value = true
    try {
      const resp = await AIService.chat({
        message: payload.text,
        context: payload.context ?? {},
        type: payload.type ?? 'general',
        history: messages.value.map(m => ({ role: m.role, content: m.content }))
      })
      return resp.content || ''
    } finally {
      isProcessing.value = false
    }
  }

  return {
    // state
    isVisible,
    isProcessing,
    messages,
    // getters
    messageCount,
    // actions
    setVisible,
    addMessage,
    clear,
    send,
  }
})
