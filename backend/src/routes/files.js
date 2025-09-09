const express = require('express')
const router = express.Router()
const FileService = require('../services/FileService')

// 获取文件内容
router.get('/content', async (req, res) => {
  try {
    const { path } = req.query
    const content = await FileService.getFileContent(path)
    res.json({ content })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// 保存文件内容
router.post('/content', async (req, res) => {
  try {
    const { path, content } = req.body
    await FileService.saveFileContent(path, content)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// 创建新文件/文件夹
router.post('/', async (req, res) => {
  try {
    const { parentPath, name, type } = req.body
    const node = await FileService.createFile(parentPath, name, type)
    res.json(node)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// 删除
router.delete('/', async (req, res) => {
  try {
    const { path } = req.query
    await FileService.deleteFile(path)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// 重命名
router.put('/rename', async (req, res) => {
  try {
    const { oldPath, newName } = req.body
    await FileService.renameFile(oldPath, newName)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
