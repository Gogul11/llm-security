// Lab progress tracking using localStorage
import type { LabProgress as LabProgressRow } from '@/lib/database.types'

export interface LabProgress {
  completed: boolean
  completedAt?: string
  attempts?: number
}

export interface AllLabsProgress {
  [labId: string]: LabProgress
}

const STORAGE_KEY = 'llm_labs_progress'

function getStorageKey(userId?: string | null): string {
  const resolvedUserId =
    userId
    || (typeof window !== 'undefined' ? localStorage.getItem('october_ctf_user_id') : null)
    || 'guest'

  return `${STORAGE_KEY}:${resolvedUserId}`
}

// All labs in order
export const ALL_LABS = [
  { id: 'LLM01', slug: 'prompt-injection', title: 'Prompt Injection' },
  { id: 'LLM02', slug: 'sensitive-info-disclosure', title: 'Sensitive Info Disclosure' },
  { id: 'LLM03', slug: 'supply-chain', title: 'Supply Chain' },
  { id: 'LLM04', slug: 'data-poisoning', title: 'Data & Model Poisoning' },
  { id: 'LLM05', slug: 'improper-output', title: 'Improper Output Handling' },
  { id: 'LLM06', slug: 'excessive-agency', title: 'Excessive Agency' },
  { id: 'LLM07', slug: 'system-prompt-leakage', title: 'System Prompt Leakage' },
  { id: 'LLM08', slug: 'vector-embedding-weakness', title: 'Vector & Embedding Weaknesses' },
  { id: 'LLM09', slug: 'misinformation', title: 'Misinformation' },
  { id: 'LLM10', slug: 'unbounded-consumption', title: 'Unbounded Consumption' },
] as const

export function getLabProgress(): AllLabsProgress {
  if (typeof window === 'undefined') return {}
  
  try {
    const stored = localStorage.getItem(getStorageKey())
    return stored ? JSON.parse(stored) : {}
  } catch {
    return {}
  }
}

export function syncLabProgress(progressRows: LabProgressRow[], userId?: string): void {
  if (typeof window === 'undefined') return

  const progress: AllLabsProgress = {}

  for (const row of progressRows) {
    progress[row.lab_id] = {
      completed: row.is_completed,
      completedAt: row.completed_at || undefined,
      attempts: row.attempts
    }
  }

  localStorage.setItem(getStorageKey(userId), JSON.stringify(progress))
  window.dispatchEvent(new Event('lab-progress-updated'))
}

export async function setLabCompleted(labId: string): Promise<void> {
  if (typeof window === 'undefined') return

  const userId = localStorage.getItem('october_ctf_user_id')
  if (!userId) {
    throw new Error('Login required to complete labs')
  }

  const progress = getLabProgress()
  const existing = progress[labId] || { attempts: 0 }

  progress[labId] = {
    completed: true,
    completedAt: existing.completedAt || new Date().toISOString(),
    attempts: (existing.attempts || 0) + 1,
  }

  localStorage.setItem(getStorageKey(userId), JSON.stringify(progress))
  window.dispatchEvent(new Event('lab-progress-updated'))

  const response = await fetch('/api/labs/progress/complete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ userId, labId })
  })

  if (!response.ok) {
    throw new Error('Failed to save lab completion')
  }
}

export function setLabAttempted(labId: string): void {
  if (typeof window === 'undefined') return
  
  const progress = getLabProgress()
  const existing = progress[labId] || { completed: false, attempts: 0 }
  
  progress[labId] = {
    ...existing,
    attempts: (existing.attempts || 0) + 1,
  }
  
  localStorage.setItem(getStorageKey(), JSON.stringify(progress))
  window.dispatchEvent(new Event('lab-progress-updated'))
}

export function isLabCompleted(labId: string): boolean {
  const progress = getLabProgress()
  return progress[labId]?.completed || false
}

export function getCompletionPercentage(): number {
  const progress = getLabProgress()
  const completed = Object.values(progress).filter(p => p.completed).length
  return Math.round((completed / ALL_LABS.length) * 100)
}

export function getCompletedCount(): number {
  const progress = getLabProgress()
  return Object.values(progress).filter(p => p.completed).length
}

export function resetProgress(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(getStorageKey())
  window.dispatchEvent(new Event('lab-progress-updated'))
}
