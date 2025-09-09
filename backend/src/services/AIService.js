const OpenAI = require('openai')
const axios = require('axios')

class AIService {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY
    this.useLocal = process.env.USE_LOCAL_AI === 'true'
    this.localEndpoint = process.env.LOCAL_AI_ENDPOINT || 'http://localhost:11434'

    if (this.openaiApiKey) {
      this.openai = new OpenAI({ apiKey: this.openaiApiKey })
    }
  }

  buildSystemPrompt(context, type, basePrompt) {
    let prompt = basePrompt || '你是一个专业的小说写作助手。'
    if (context) {
      prompt += '\n\n当前上下文：'
      if (context.currentFile) prompt += `\n- 当前编辑文件：${context.currentFile}`
      if (context.characters?.length) prompt += `\n- 角色：${context.characters.join(', ')}`
      if (context.plotPoints?.length) prompt += `\n- 情节点：${context.plotPoints.join('; ')}`
    }
    switch (type) {
      case 'plot': prompt += '\n\n请重点给出具体的情节推进建议。'; break
      case 'character': prompt += '\n\n请重点分析角色动机与成长建议。'; break
      case 'dialogue': prompt += '\n\n请重点优化对话自然度与角色声线。'; break
      case 'style': prompt += '\n\n请重点给出写作风格与文笔改进建议。'; break
    }
    return prompt
  }

  async chat({ message, context, type = 'general', history = [], settings = {} }) {
    const systemPrompt = this.buildSystemPrompt(context, type, settings.systemPrompt)
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-10).map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: message }
    ]

    if (this.useLocal) {
      return this.chatWithLocal(messages, settings)
    }

    if (!this.openai) {
      // 无API Key时返回占位文本，避免服务崩溃
      return { content: 'AI服务未配置（缺少 OPENAI_API_KEY 或本地模型），暂时返回占位提示。' }
    }

    const completion = await this.openai.chat.completions.create({
      model: settings.model || 'gpt-3.5-turbo',
      messages,
      temperature: settings.temperature ?? 0.7,
      max_tokens: settings.maxTokens ?? 800
    })

    return {
      content: completion.choices?.[0]?.message?.content || '',
      usage: completion.usage || undefined
    }
  }

  async chatWithLocal(messages, settings) {
    const resp = await axios.post(`${this.localEndpoint}/api/chat`, {
      model: settings.model || 'llama2',
      messages,
      stream: false,
      options: {
        temperature: settings.temperature ?? 0.7,
        num_predict: settings.maxTokens ?? 800
      }
    })
    return { content: resp.data?.message?.content || '' }
  }

  async getSuggestions(text, context) {
    const prompt = `基于以下文本，提供5条可执行的改进建议：\n\n${text.slice(0, 2000)}`
    return (await this.chat({ message: prompt, context, type: 'general', history: [], settings: { temperature: 0.4 } }))
      .content.split('\n')
      .filter(l => /^\s*(\d+\.|-)/.test(l))
      .map(l => l.replace(/^\s*\d+\.\s*/, '').replace(/^\s*-\s*/, ''))
      .slice(0, 5)
  }

  async analyzeWritingStyle(text) {
    const prompt = `请从文体、语言、情感与可改进点四方面分析以下文本：\n\n${text.slice(0, 3000)}`
    const resp = await this.chat({ message: prompt, context: null, type: 'style', history: [], settings: { temperature: 0.3 } })
    return {
      analysis: resp.content,
      wordCount: text.length,
      sentenceCount: text.split(/[.!?。！？]/).length
    }
  }

  async generateContinuation(text, length = 'medium', context) {
    const lengthMap = { short: '100-200字', medium: '300-500字', long: '500-800字' }
    const prompt = `请在保持风格与连贯性的前提下续写${lengthMap[length] || '300-500字'}：\n\n${text.slice(-1000)}`
    const resp = await this.chat({ message: prompt, context, type: 'plot', history: [], settings: { temperature: 0.8 } })
    return resp.content
  }

  async improveText(text, type = 'style', context) {
    const map = {
      grammar: '请修正以下文本的语法与标点错误：',
      style: '请改进以下文本的表现力与可读性：',
      clarity: '请重写以下文本，使其更清晰易懂：',
      engagement: '请增强以下文本的吸引力与节奏：'
    }
    const prompt = `${map[type] || map.style}\n\n${text}`
    const resp = await this.chat({ message: prompt, context, type: 'style', history: [], settings: { temperature: 0.5 } })
    return resp.content
  }
}

module.exports = new AIService()
