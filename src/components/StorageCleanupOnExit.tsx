'use client'

import { useEffect } from 'react'
import { clearAppLocalStorage } from '@/lib/auth'

export function StorageCleanupOnExit() {
  useEffect(() => {
    const handleExit = () => {
      clearAppLocalStorage()
    }

    window.addEventListener('beforeunload', handleExit)
    window.addEventListener('pagehide', handleExit)

    return () => {
      window.removeEventListener('beforeunload', handleExit)
      window.removeEventListener('pagehide', handleExit)
    }
  }, [])

  return null
}
