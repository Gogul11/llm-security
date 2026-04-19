'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2, Plus, Users, Shield, RefreshCw, Download, Trash2 } from 'lucide-react'
import { useOctober } from '@/contexts/OctoberContext'
import { normalizeRoomCode } from '@/lib/auth'

interface RoomUser {
  id: string
  username: string
  name: string | null
  rollno: string | null
  email: string | null
  challenge_points: number
  lab_points: number
  total_flags_captured: number
  total_time_spent: number
  created_at: string
}

interface AdminRoom {
  id: string
  name: string
  code: string
  description: string | null
  created_at: string
  users: RoomUser[]
}

export default function AdminDashboardPage() {
  const { user, logout } = useOctober()
  const [rooms, setRooms] = useState<AdminRoom[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: ''
  })

  const fetchRooms = async (showRefreshState = false) => {
    if (!user) return

    if (showRefreshState) {
      setIsRefreshing(true)
    }

    try {
      setError(null)
      const response = await fetch('/api/admin/rooms', {
        headers: {
          'x-user-id': user.id
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load rooms')
      }

      setRooms(data.rooms || [])
    } catch (err: any) {
      setError(err.message || 'Failed to load rooms')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchRooms()
  }, [user])

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setError(null)
    setIsCreating(true)

    try {
      const response = await fetch('/api/admin/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user.id
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          code: normalizeRoomCode(formData.code),
          description: formData.description.trim() || null
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create room')
      }

      setFormData({ name: '', code: '', description: '' })
      await fetchRooms()
    } catch (err: any) {
      setError(err.message || 'Failed to create room')
    } finally {
      setIsCreating(false)
    }
  }

  const exportRoom = (room: AdminRoom) => {
    const headers = [
      'Name',
      'Username',
      'Roll No',
      'Email',
      'Assessment Points',
      'Lab Points',
      'Flags Captured',
      'Time Spent (seconds)',
      'Joined At'
    ]

    const rows = room.users.map((student) => [
      student.name || '',
      student.username,
      student.rollno || '',
      student.email || '',
      student.challenge_points.toString(),
      student.lab_points.toString(),
      student.total_flags_captured.toString(),
      student.total_time_spent.toString(),
      student.created_at
    ])

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${room.code.toLowerCase()}-students.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleDeleteRoom = async (room: AdminRoom) => {
    if (!user) return

    const confirmed = window.confirm(
      `Delete room "${room.name}" (${room.code})? Students will be removed from this room assignment.`
    )

    if (!confirmed) return

    setError(null)
    setActiveRoomId(room.id)

    try {
      const response = await fetch(`/api/admin/rooms?roomId=${encodeURIComponent(room.id)}`, {
        method: 'DELETE',
        headers: {
          'x-user-id': user.id
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete room')
      }

      await fetchRooms()
    } catch (err: any) {
      setError(err.message || 'Failed to delete room')
    } finally {
      setActiveRoomId(null)
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0e14] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 rounded-2xl border border-cyan-500/20 bg-slate-950/80 p-8 shadow-2xl shadow-cyan-900/20 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">
              <Shield className="h-4 w-4" />
              Admin dashboard
            </div>
            <h1 className="mt-4 text-4xl font-bold">Room Management</h1>
            <p className="mt-3 max-w-2xl text-gray-400">
              Create rooms for students and monitor the users who joined each room.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-cyan-500/20 bg-slate-900/70 px-4 py-3 text-sm">
              Logged in as <span className="font-semibold text-cyan-300">{user?.name || user?.username}</span>
            </div>
            <button
              onClick={() => fetchRooms(true)}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm font-medium text-cyan-300 transition-colors hover:border-cyan-300 hover:text-white disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              onClick={logout}
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300 transition-colors hover:border-red-400 hover:text-white"
            >
              Logout
            </button>
            <Link
              href="/assessments"
              className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm font-medium text-cyan-300 transition-colors hover:border-cyan-300 hover:text-white"
            >
              Assessments
            </Link>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
          <section className="rounded-2xl border border-cyan-500/20 bg-[#111827] p-6 shadow-xl shadow-cyan-900/10">
            <div className="flex items-center gap-2 text-cyan-300">
              <Plus className="h-5 w-5" />
              <h2 className="text-xl font-semibold">Create Room</h2>
            </div>

            <form onSubmit={handleCreateRoom} className="mt-6 space-y-4">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm text-gray-300">
                  Room Name
                </label>
                <input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full rounded-lg border border-cyan-900/40 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-500/60"
                  placeholder="Section A"
                  required
                />
              </div>

              <div>
                <label htmlFor="code" className="mb-2 block text-sm text-gray-300">
                  Room Code
                </label>
                <input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
                  className="w-full rounded-lg border border-cyan-900/40 bg-slate-950 px-4 py-3 uppercase text-white outline-none transition focus:border-cyan-500/60"
                  placeholder="SEC-A"
                  required
                />
              </div>

              <div>
                <label htmlFor="description" className="mb-2 block text-sm text-gray-300">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full rounded-lg border border-cyan-900/40 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-500/60"
                  placeholder="Optional note for the room"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isCreating}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-600 to-cyan-500 px-5 py-3 font-semibold text-white transition hover:from-cyan-500 hover:to-cyan-400 disabled:opacity-60"
              >
                {isCreating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
                {isCreating ? 'Creating room...' : 'Create room'}
              </button>
            </form>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-cyan-300">
              <Users className="h-5 w-5" />
              <h2 className="text-xl font-semibold">Rooms and Students</h2>
            </div>

            {isLoading ? (
              <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-cyan-500/20 bg-[#111827]">
                <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
              </div>
            ) : rooms.length === 0 ? (
              <div className="rounded-2xl border border-cyan-500/20 bg-[#111827] p-8 text-gray-400">
                No rooms created yet.
              </div>
            ) : (
              rooms.map((room) => (
                <div key={room.id} className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-[#111827] shadow-xl shadow-cyan-900/10">
                  <div className="flex flex-col gap-3 border-b border-cyan-500/10 bg-slate-950/60 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-2xl font-semibold text-white">{room.name}</h3>
                      <p className="mt-1 text-sm text-gray-400">
                        Room code: <span className="font-mono text-cyan-300">{room.code}</span>
                      </p>
                      {room.description && (
                        <p className="mt-2 text-sm text-gray-500">{room.description}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="rounded-lg border border-cyan-500/20 bg-slate-900/70 px-4 py-3 text-sm text-gray-300">
                        {room.users.length} student{room.users.length === 1 ? '' : 's'}
                      </div>
                      <button
                        onClick={() => exportRoom(room)}
                        className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300 transition-colors hover:border-emerald-400 hover:text-white"
                      >
                        <Download className="h-4 w-4" />
                        Export
                      </button>
                      <button
                        onClick={() => handleDeleteRoom(room)}
                        disabled={activeRoomId === room.id}
                        className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300 transition-colors hover:border-red-400 hover:text-white disabled:opacity-60"
                      >
                        {activeRoomId === room.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        {activeRoomId === room.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead className="bg-slate-950/40 text-gray-400">
                        <tr>
                          <th className="px-6 py-3 font-medium">Student</th>
                          <th className="px-6 py-3 font-medium">Roll No</th>
                          <th className="px-6 py-3 font-medium">Email</th>
                          <th className="px-6 py-3 font-medium">Assessment</th>
                          <th className="px-6 py-3 font-medium">Labs</th>
                        </tr>
                      </thead>
                      <tbody>
                        {room.users.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-6 py-6 text-center text-gray-500">
                              No students joined this room yet.
                            </td>
                          </tr>
                        ) : (
                          room.users.map((student) => (
                            <tr key={student.id} className="border-t border-cyan-500/10 text-gray-200">
                              <td className="px-6 py-4">
                                <div className="font-medium text-white">{student.name || student.username}</div>
                                <div className="text-xs text-gray-500">@{student.username}</div>
                              </td>
                              <td className="px-6 py-4">{student.rollno || '-'}</td>
                              <td className="px-6 py-4">{student.email || '-'}</td>
                              <td className="px-6 py-4">{student.challenge_points}/100</td>
                              <td className="px-6 py-4">{student.lab_points}/100</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
