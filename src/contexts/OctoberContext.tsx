'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { createBrowserClient } from '@/lib/supabase'
import { syncLabProgress } from '@/lib/lab-progress'
import { USER_STORAGE_KEY, USERNAME_STORAGE_KEY, clearAppLocalStorage } from '@/lib/auth'
import type { CTFUser, LevelProgress, LabProgress } from '@/lib/database.types'

interface OctoberContextType {
  user: CTFUser | null
  isLoading: boolean
  userProgress: LevelProgress[]
  userLabProgress: LabProgress[]
  refreshUser: () => Promise<void>
  refreshProgress: () => Promise<void>
  refreshLabProgress: () => Promise<void>
  logout: () => void
}

const OctoberContext = createContext<OctoberContextType | undefined>(undefined)

export function OctoberProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CTFUser | null>(null)
  const [userProgress, setUserProgress] = useState<LevelProgress[]>([])
  const [userLabProgress, setUserLabProgress] = useState<LabProgress[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const refreshUser = async () => {
    const userId = localStorage.getItem(USER_STORAGE_KEY)
    if (!userId) {
      setUser(null)
      setIsLoading(false)
      return
    }

    try {
      const supabase = createBrowserClient()
      const { data, error } = await supabase
        .from('ctf_users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) throw error
      setUser(data)
    } catch (error) {
      console.error('Failed to fetch user:', error)
      setUser(null)
      localStorage.removeItem(USER_STORAGE_KEY)
      localStorage.removeItem(USERNAME_STORAGE_KEY)
    } finally {
      setIsLoading(false)
    }
  }

  const refreshProgress = async () => {
    const userId = localStorage.getItem(USER_STORAGE_KEY)
    if (!userId) return

    try {
      // Use API route to bypass RLS
      const response = await fetch(`/api/october/progress/user?userId=${userId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch progress')
      }

      const result = await response.json()
      setUserProgress(result.data || [])
    } catch (error) {
      console.error('Failed to fetch progress:', error)
      setUserProgress([])
    }
  }

  const refreshLabProgress = async () => {
    const userId = localStorage.getItem(USER_STORAGE_KEY)
    if (!userId) return

    try {
      const response = await fetch(`/api/labs/progress/user?userId=${userId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch lab progress')
      }

      const result = await response.json()
      const progress = result.data || []
      setUserLabProgress(progress)
      syncLabProgress(progress, userId)
    } catch (error) {
      console.error('Failed to fetch lab progress:', error)
      setUserLabProgress([])
    }
  }

  const logout = () => {
    setUser(null)
    setUserProgress([])
    setUserLabProgress([])
    clearAppLocalStorage()
    window.dispatchEvent(new Event('lab-progress-updated'))
  }

  useEffect(() => {
    refreshUser()
  }, [])

  useEffect(() => {
    if (user) {
      refreshProgress()
      refreshLabProgress()
    }
  }, [user])

  return (
    <OctoberContext.Provider
      value={{
        user,
        isLoading,
        userProgress,
        userLabProgress,
        refreshUser,
        refreshProgress,
        refreshLabProgress,
        logout
      }}
    >
      {children}
    </OctoberContext.Provider>
  )
}

export function useOctober() {
  const context = useContext(OctoberContext)
  if (context === undefined) {
    throw new Error('useOctober must be used within an OctoberProvider')
  }
  return context
}
