const express = require('express')
const router = express.Router()
const ProjectService = require('../services/ProjectService')

// 获取项目列表
router.get('/', async (_req, res) => {
  try {
    const projects = await ProjectService.listProjects()
    res.json(projects)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// 创建项目
router.post('/', async (req, res) => {
  try {
    const { name, description = '', template = 'novel' } = req.body
    const project = await ProjectService.createProject(name, description, template)
    res.json(project)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// 获取项目信息
router.get('/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params
    const project = await ProjectService.getProject(projectId)
    res.json(project)
  } catch (err) {
    res.status(404).json({ error: err.message })
  }
})

// 获取项目文件树
router.get('/:projectId/files', async (req, res) => {
  try {
    const { projectId } = req.params
    const tree = await ProjectService.getProjectTree(projectId)
    res.json(tree)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
