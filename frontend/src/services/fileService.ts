import axios from 'axios'

const API_BASE = '/api'

export interface ProjectInfo {
  id: string
  name: string
  description?: string
  rootPath: string
}

export class FileService {
  static async listProjects() {
    const { data } = await axios.get(`${API_BASE}/projects`)
    return data
  }

  static async getProject(projectId: string): Promise<ProjectInfo> {
    const { data } = await axios.get(`${API_BASE}/projects/${projectId}`)
    return data
  }

  static async createProject(name: string, description = '', template = 'novel'): Promise<ProjectInfo> {
    const { data } = await axios.post(`${API_BASE}/projects`, { name, description, template })
    return data
  }

  static async getProjectTree(projectId: string) {
    const { data } = await axios.get(`${API_BASE}/projects/${projectId}/files`)
    return data
  }

  static async getFileContent(filePath: string): Promise<string> {
    const { data } = await axios.get(`${API_BASE}/files/content`, { params: { path: filePath } })
    return data.content
  }

  static async saveFileContent(filePath: string, content: string) {
    await axios.post(`${API_BASE}/files/content`, { path: filePath, content })
  }

  static async createFile(parentPath: string, name: string, type: string) {
    const { data } = await axios.post(`${API_BASE}/files`, { parentPath, name, type })
    return data
  }
}
