export const ADMIN_TOKEN_KEY = 'admin_token'
export const ADMIN_INFO_KEY = 'admin_info'

export interface AdminInfo {
  id: number
  account: string
  name: string
  grade: number
}

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || ''
}

export function setAdminToken(token: string) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token)
}

export function removeAdminToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY)
}

export function getAdminInfo(): AdminInfo | null {
  const raw = localStorage.getItem(ADMIN_INFO_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as AdminInfo
  } catch {
    localStorage.removeItem(ADMIN_INFO_KEY)
    return null
  }
}

export function setAdminInfo(adminInfo: AdminInfo) {
  localStorage.setItem(ADMIN_INFO_KEY, JSON.stringify(adminInfo))
}

export function removeAdminInfo() {
  localStorage.removeItem(ADMIN_INFO_KEY)
}

export function clearAdminAuth() {
  removeAdminToken()
  removeAdminInfo()
}

