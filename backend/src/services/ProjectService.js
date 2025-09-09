const path = require('path')
const fs = require('fs-extra')

const DATA_ROOT = path.join(__dirname, '..', '..', '..', 'data')
const PROJECTS_ROOT = path.join(DATA_ROOT, 'projects')

function ensureDirs() {
  fs.ensureDirSync(PROJECTS_ROOT)
}

function buildTemplateStructure(projectRoot, template = 'novel') {
  const folders = [
    'chapters',
    'characters',
    'settings',
    'notes'
  ]
  folders.forEach(folder => fs.ensureDirSync(path.join(projectRoot, folder)))
  // 基础README
  const readme = `# 项目：${path.basename(projectRoot)}\n\n欢迎使用 NovelWriter Pro！\n` 
  fs.writeFileSync(path.join(projectRoot, 'README.md'), readme, 'utf-8')
}

function toTree(dir) {
  const stat = fs.statSync(dir)
  const name = path.basename(dir)
  const node = {
    id: Buffer.from(dir).toString('base64'),
    name,
    type: stat.isDirectory() ? 'folder' : guessType(name),
    path: dir,
    createdAt: stat.birthtime,
    updatedAt: stat.mtime
  }
  if (stat.isDirectory()) {
    node.children = fs.readdirSync(dir).map(p => toTree(path.join(dir, p)))
  }
  return node
}

function guessType(name) {
  if (name.endsWith('.md')) return 'markdown'
  return 'file'
}

class ProjectService {
  static async listProjects() {
    ensureDirs()
    const items = await fs.readdir(PROJECTS_ROOT)
    return items.map(name => ({
      id: name,
      name,
      rootPath: path.join(PROJECTS_ROOT, name)
    }))
  }

  static async createProject(name, description = '', template = 'novel') {
    ensureDirs()
    const id = name.replace(/\s+/g, '-').toLowerCase()
    const projectRoot = path.join(PROJECTS_ROOT, id)
    await fs.ensureDir(projectRoot)
    buildTemplateStructure(projectRoot, template)
    const meta = { id, name, description, createdAt: new Date().toISOString() }
    await fs.writeJson(path.join(projectRoot, 'project.json'), meta, { spaces: 2 })
    return { id, name, description, rootPath: projectRoot }
  }

  static async getProject(projectId) {
    ensureDirs()
    const projectRoot = path.join(PROJECTS_ROOT, projectId)
    if (!(await fs.pathExists(projectRoot))) throw new Error('Project not found')
    const metaPath = path.join(projectRoot, 'project.json')
    const meta = (await fs.pathExists(metaPath)) ? await fs.readJson(metaPath) : { id: projectId, name: projectId }
    return { ...meta, rootPath: projectRoot }
  }

  static async getProjectTree(projectId) {
    const project = await this.getProject(projectId)
    return toTree(project.rootPath)
  }
}

module.exports = ProjectService
