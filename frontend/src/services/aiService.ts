import axios from 'axios'

const API_BASE = '/api/ai'

export class AIService {
  static async chat(payload: {
    message: string
    context: any
    type?: string
    history?: Array<{ role: 'user' | 'assistant', content: string }>
    settings?: Record<string, any>
  }) {
    const { data } = await axios.post(`${API_BASE}/chat`, payload)
    return data
  }

  static async suggestions(text: string, context: any) {
    const { data } = await axios.post(`${API_BASE}/suggestions`, { text, context })
    return data.suggestions as string[]
  }
}
