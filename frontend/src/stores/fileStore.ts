import { defineStore } from 'pinia'
import { ref } from 'vue'
import { FileService } from '../services/fileService'

export interface FileNode {
  id: string
  name: string
  type: 'folder' | 'markdown' | 'file'
  path: string
  children?: FileNode[]
}

export const useFileStore = defineStore('file', () => {
  const projectId = ref<string>('default')
  const fileTree = ref<FileNode[] | any>([])
  const currentFile = ref<FileNode | null>(null)
  const currentContent = ref<string>('')

  const ensureDefaultProject = async () => {
    try {
      // 尝试获取当前 projectId 的项目信息
      try {
        const proj = await FileService.getProject(projectId.value)
        // 同步可能不一致的 id
        if (proj?.id && proj.id !== projectId.value) {
          projectId.value = proj.id
        }
      } catch {
        // 不存在则创建，并将 projectId 更新为创建结果的 id
        const created = await FileService.createProject('Default Project', '默认项目', 'novel')
        if (created?.id) projectId.value = created.id
      }
      await refreshTree()
    } catch (e) {
      console.error(e)
    }
  }

  const refreshTree = async () => {
    const tree = await FileService.getProjectTree(projectId.value)
    // 后端返回的是树根对象，将其统一转为数组展示
    fileTree.value = Array.isArray(tree) ? tree : [tree]
  }

  const selectByPath = async (path: string) => {
    const find = (nodes: FileNode[]): FileNode | null => {
      for (const n of nodes) {
        if (n.path === path) return n
        if (n.children) {
          const r = find(n.children)
          if (r) return r
        }
      }
      return null
    }
    const node = find(fileTree.value as FileNode[])
    if (node) {
      currentFile.value = node
      await loadContent(node.path)
    }
  }

  const loadContent = async (path: string) => {
    currentContent.value = await FileService.getFileContent(path)
  }

  const setCurrentContent = (text: string) => {
    currentContent.value = text
  }

  const saveCurrent = async () => {
    if (!currentFile.value) return
    await FileService.saveFileContent(currentFile.value.path, currentContent.value)
    await refreshTree()
  }

  const createMarkdown = async () => {
    // 在项目根目录创建一个 Markdown 文件
    const project = await FileService.getProject(projectId.value)
    const parentPath = project.rootPath
    const name = `新建文档-${Date.now()}`
    const node = await FileService.createFile(parentPath, name, 'markdown')
    await refreshTree()
    await selectByPath(node.path)
  }

  return {
    projectId,
    fileTree,
    currentFile,
    currentContent,
    ensureDefaultProject,
    refreshTree,
    selectByPath,
    loadContent,
    setCurrentContent,
    saveCurrent,
    createMarkdown,
  }
})
