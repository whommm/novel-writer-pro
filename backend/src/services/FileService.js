const path = require('path')
const fs = require('fs-extra')

const DATA_ROOT = path.join(__dirname, '..', '..', '..', 'data')
const PROJECTS_ROOT = path.join(DATA_ROOT, 'projects')

function ensureDirs() {
  fs.ensureDirSync(PROJECTS_ROOT)
}

function toFileNode(fullPath, rootPath) {
  const stat = fs.statSync(fullPath)
  const rel = path.relative(rootPath, fullPath)
  const name = path.basename(fullPath)
  const isDir = stat.isDirectory()

  const node = {
    id: Buffer.from(rel || name).toString('base64'),
    name,
    type: isDir ? 'folder' : guessType(name),
    path: fullPath,
    createdAt: stat.birthtime,
    updatedAt: stat.mtime
  }

  if (isDir) {
    node.children = fs
      .readdirSync(fullPath)
      .map(p => toFileNode(path.join(fullPath, p), rootPath))
  }

  return node
}

function guessType(name) {
  if (name.endsWith('.md')) return 'markdown'
  return 'file'
}

class FileService {
  static async getFileContent(filePath) {
    ensureDirs()
    if (!filePath) throw new Error('path is required')
    const exists = await fs.pathExists(filePath)
    if (!exists) return ''
    return fs.readFile(filePath, 'utf-8')
  }

  static async saveFileContent(filePath, content) {
    ensureDirs()
    if (!filePath) throw new Error('path is required')
    await fs.ensureFile(filePath)
    await fs.writeFile(filePath, content ?? '', 'utf-8')
  }

  static async createFile(parentPath, name, type = 'markdown') {
    ensureDirs()
    if (!parentPath || !name) throw new Error('parentPath and name are required')
    await fs.ensureDir(parentPath)

    let targetPath = path.join(parentPath, name)
    if (type !== 'folder' && !path.extname(targetPath)) {
      targetPath += '.md'
    }

    if (type === 'folder') {
      await fs.ensureDir(targetPath)
    } else {
      await fs.ensureFile(targetPath)
      await fs.writeFile(targetPath, `# ${name}\n`, 'utf-8')
    }

    const rootPath = parentPath
    return toFileNode(targetPath, rootPath)
  }

  static async deleteFile(filePath) {
    ensureDirs()
    if (!filePath) throw new Error('path is required')
    await fs.remove(filePath)
  }

  static async renameFile(oldPath, newName) {
    ensureDirs()
    if (!oldPath || !newName) throw new Error('oldPath and newName are required')
    const dir = path.dirname(oldPath)
    const newPath = path.join(dir, newName)
    await fs.move(oldPath, newPath, { overwrite: false })
    return newPath
  }
}

module.exports = FileService
