const express = require('express')
const router = express.Router()
const AIService = require('../services/AIService')

// 健康检查
router.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// AI聊天
router.post('/chat', async (req, res) => {
  try {
    const { message, context, type, history = [], settings = {} } = req.body
    const response = await AIService.chat({ message, context, type, history, settings })
    res.json(response)
  } catch (err) {
    console.error('AI chat error:', err)
    res.status(500).json({ error: 'AI服务暂不可用', details: err.message })
  }
})

// 建议
router.post('/suggestions', async (req, res) => {
  try {
    const { text, context } = req.body
    const suggestions = await AIService.getSuggestions(text, context)
    res.json({ suggestions })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// 风格分析
router.post('/analyze-style', async (req, res) => {
  try {
    const { text } = req.body
    const result = await AIService.analyzeWritingStyle(text)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// 续写
router.post('/generate', async (req, res) => {
  try {
    const { text, length = 'medium', context } = req.body
    const continuation = await AIService.generateContinuation(text, length, context)
    res.json({ continuation })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// 改进文本
router.post('/improve', async (req, res) => {
  try {
    const { text, type = 'style', context } = req.body
    const improved = await AIService.improveText(text, type, context)
    res.json({ improved })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
