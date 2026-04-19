'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Shield, User, Mail, Trophy, Loader2 } from 'lucide-react'
import { createBrowserClient, supabaseHelpers } from '@/lib/supabase'
import { useOctober } from '@/contexts/OctoberContext'

export default function OctoberRegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { refreshUser } = useOctober()
  const redirectTarget = searchParams.get('redirect') || '/assessments'
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    rollno: '',
    email: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      // Validate username
      if (formData.username.length < 3) {
        throw new Error('Username must be at least 3 characters')
      }

      if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
        throw new Error('Username can only contain letters, numbers, and underscores')
      }

      if (!formData.name.trim()) {
        throw new Error('Name is required')
      }

      if (!formData.rollno.trim()) {
        throw new Error('Roll number is required')
      }

      const supabase = createBrowserClient()

      const user = await supabaseHelpers.getOrCreateUser(supabase, {
        username: formData.username.trim(),
        name: formData.name.trim(),
        rollno: formData.rollno.trim(),
        display_name: formData.name.trim(),
        email: formData.email.trim() || null,
        challenge_points: 0,
        lab_points: 0
      })

      // Store user ID in localStorage
      localStorage.setItem('october_ctf_user_id', user.id)
      localStorage.setItem('october_ctf_username', user.username)

      // Update context so the /assessments page sees the authenticated user
      await refreshUser()

      router.push(redirectTarget)
    } catch (err: any) {
      console.error('Registration error:', err)
      if (err.message?.includes('duplicate key')) {
        setError('Username or roll number already exists. Please use different details.')
      } else {
        setError(err.message || 'Failed to register. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <main className="min-h-screen bg-[#0a0e14] text-white">
      <div className="relative bg-gradient-to-b from-slate-950 via-slate-900/80 to-[#0a0e14] border-b border-cyan-500/20 overflow-hidden">
        <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {/* Back Link */}
          <Link
            href="/assessments"
            className="inline-flex items-center text-gray-400 hover:text-cyan-400 mb-8 transition-colors"
          >
            ← Back to Challenge
          </Link>

          <div className="inline-flex items-center gap-2 bg-cyan-900/30 border border-cyan-400/40 rounded-full px-5 py-2.5 mb-6 shadow-lg shadow-cyan-900/20">
            <Shield className="w-4 h-4 text-cyan-300" />
            <span className="text-sm font-semibold text-cyan-200">
              Join the Challenge
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Register for CTF
            </span>
          </h1>

          <p className="text-xl text-gray-300 mb-8">
            Create your account to track progress, compete on the leaderboard, and earn your completion certificate.
          </p>
        </div>
      </div>

      {/* Registration Form */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-slate-900/40 border-2 border-cyan-900/40 rounded-xl p-8 shadow-2xl shadow-cyan-900/20">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-cyan-900/30 border border-cyan-500/50 rounded-full mb-4">
              <Trophy className="w-8 h-8 text-cyan-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Create Your Profile</h2>
            <p className="text-gray-400">Create a profile to save progress and compete on the leaderboard</p>
          </div>

          {error && (
            <div className="mb-6 bg-red-900/20 border border-red-500/50 rounded-lg p-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">
                Username *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="w-5 h-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  minLength={3}
                  maxLength={30}
                  pattern="[a-zA-Z0-9_]+"
                  placeholder="agent_hunter"
                  className="w-full pl-10 pr-4 py-3 bg-gray-900/80 border-2 border-cyan-900/40 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/60 focus:shadow-[0_0_15px_rgba(251,146,60,0.2)] transition-all"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Letters, numbers, and underscores only</p>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                Name *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="w-5 h-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  maxLength={50}
                  placeholder="Your full name"
                  className="w-full pl-10 pr-4 py-3 bg-gray-900/80 border-2 border-cyan-900/40 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/60 focus:shadow-[0_0_15px_rgba(251,146,60,0.2)] transition-all"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Stored in the database and shown on scoreboards</p>
            </div>

            {/* Roll Number */}
            <div>
              <label htmlFor="rollno" className="block text-sm font-medium text-gray-300 mb-2">
                Roll Number *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Trophy className="w-5 h-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  id="rollno"
                  name="rollno"
                  value={formData.rollno}
                  onChange={handleInputChange}
                  required
                  maxLength={30}
                  placeholder="23CS001"
                  className="w-full pl-10 pr-4 py-3 bg-gray-900/80 border-2 border-cyan-900/40 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/60 focus:shadow-[0_0_15px_rgba(251,146,60,0.2)] transition-all"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Used together with your name to login</p>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Email (Optional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="w-5 h-5 text-gray-500" />
                </div>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="your@email.com"
                  className="w-full pl-10 pr-4 py-3 bg-gray-900/80 border-2 border-cyan-900/40 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/60 focus:shadow-[0_0_15px_rgba(251,146,60,0.2)] transition-all"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">For certificate delivery and updates</p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-6 py-4 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-semibold transition-all shadow-lg shadow-cyan-900/20 hover:shadow-cyan-500/30 hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Profile...
                </>
              ) : (
                <>
                  Create Profile
                </>
              )}
            </button>
          </form>

          {/* Features */}
          <div className="mt-8 pt-8 border-t border-gray-800">
            <p className="text-sm text-gray-400 mb-4 text-center">What you get:</p>
            <div className="space-y-3">
              {[
                '📊 Track your progress across all levels',
                '🏆 Compete on the global leaderboard',
                '🎓 Earn a completion certificate',
                '⏱️ View your time and hint statistics'
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3 text-sm text-gray-300">
                  <div className="w-1.5 h-1.5 bg-orange-400 rounded-full"></div>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
