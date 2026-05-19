export interface User {
  id: number
  username: string
  nickname: string
  email: string
  phone: string
  avatar: string
  storageUsed: number
  storageLimit: number
  storageUsedStr: string
  storageLimitStr: string
  storagePercent: number
  role: string
  status: number
  createTime: string
  lastLoginTime: string
}

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
  email: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: {
    id: number
    username: string
    nickname: string
    avatar: string
  }
}

export interface RegisterResponse {
  userId: number
  username: string
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface StorageInfo {
  storageUsed: number
  storageLimit: number
  storageUsedStr: string
  storageLimitStr: string
  storagePercent: number
  fileCount: number
  folderCount: number
}

export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

export interface UpdateUserRequest {
  nickname?: string
  email?: string
  phone?: string
}

// 文件相关类型（从 file.ts 导出）
export * from './file'

// 分享相关类型（从 share.ts 导出）
export * from './share'

// 文件夹树节点
export interface FolderTreeItem {
  id: number
  folderName: string
  parentId: number
  children?: FolderTreeItem[]
}
