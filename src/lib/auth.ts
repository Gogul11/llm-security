export const ADMIN_ROLLNO = '5020'
export const ADMIN_NAME = 'ADMIN_LLM'

export const USER_STORAGE_KEY = 'october_ctf_user_id'
export const USERNAME_STORAGE_KEY = 'october_ctf_username'
export const LAB_PROGRESS_STORAGE_PREFIX = 'llm_labs_progress'
export const APP_STORAGE_KEYS = [
  USER_STORAGE_KEY,
  USERNAME_STORAGE_KEY,
  'llm_mode',
  'groq_api_key',
  'local_model'
]

export function normalizeName(value: string) {
  return value.trim()
}

export function normalizeRollno(value: string) {
  return value.trim()
}

export function normalizeRoomCode(value: string) {
  return value.trim().toUpperCase()
}

export function isAdminCredentials(rollno: string, name: string) {
  return normalizeRollno(rollno) === ADMIN_ROLLNO && normalizeName(name) === ADMIN_NAME
}

export function clearAppLocalStorage() {
  if (typeof window === 'undefined') return

  const keysToRemove = new Set<string>(APP_STORAGE_KEYS)

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key) continue

    if (key.startsWith(`${LAB_PROGRESS_STORAGE_PREFIX}:`) || key.startsWith('model_')) {
      keysToRemove.add(key)
    }
  }

  for (const key of keysToRemove) {
    localStorage.removeItem(key)
  }
}
