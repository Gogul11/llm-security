'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Shield, User, Loader2, LogIn, KeyRound } from 'lucide-react'
import { useOctober } from '@/contexts/OctoberContext'
import { USER_STORAGE_KEY, USERNAME_STORAGE_KEY } from '@/lib/auth'

export default function OctoberLoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { refreshUser } = useOctober()
  const redirectTarget = searchParams.get('redirect') || '/assessments'
  const [rollno, setRollno] = useState('')
  const [name, setName] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      if (!rollno.trim() || !name.trim()) {
        throw new Error('Roll number and name are required')
      }

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          rollno,
          name,
          roomCode
        })
      })

      const data = await response.json()

      if (!response.ok || !data.user) {
        throw new Error(data.error || 'Failed to login. Please try again.')
      }

      localStorage.setItem(USER_STORAGE_KEY, data.user.id)
      localStorage.setItem(USERNAME_STORAGE_KEY, data.user.username)

      await refreshUser()

      router.push(data.redirectTo || redirectTarget)
    } catch (err: any) {
      console.error('Login error:', err)
      setError(err.message || 'Failed to login. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0e14] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="w-12 h-12 text-cyan-400" />
          </div>
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
            Welcome Back!
          </h1>
          <p className="text-gray-400">
            Login to continue your challenge
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Roll Number Field */}
            <div>
              <label htmlFor="rollno" className="block text-sm font-medium text-gray-300 mb-2">
                Roll Number
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  id="rollno"
                  value={rollno}
                  onChange={(e) => setRollno(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  placeholder="Enter your roll number"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Name Field */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  placeholder="Enter your name"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="roomCode" className="block text-sm font-medium text-gray-300 mb-2">
                Room Code
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  id="roomCode"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="w-full pl-10 pr-4 py-3 uppercase bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  placeholder="Enter your room code"
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-900/30 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-600 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold rounded-lg transition-all shadow-lg disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Logging in...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>Login</span>
                </>
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">
              Don't have an account?{' '}
              <Link
                href={`/assessments/register?redirect=${encodeURIComponent(redirectTarget)}`}
                className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
              >
                Register here
              </Link>
            </p>
          </div>

          {/* Back Link */}
          <div className="mt-4 text-center">
            <Link
              href="/assessments"
              className="text-gray-500 hover:text-gray-400 text-sm transition-colors"
            >
              ← Back to Challenge
            </Link>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-cyan-900/20 border border-cyan-500/30 rounded-lg p-4 text-center">
          <p className="text-sm text-gray-300">
            <span className="text-cyan-400 font-medium">New here?</span>
            <br />
            Ask your instructor for the room code, then register to access labs and assessments.
          </p>
        </div>
      </div>
    </main>
  )
}
