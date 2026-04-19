import { NextRequest } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { isAdminCredentials, normalizeName, normalizeRollno, normalizeRoomCode } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { username, name, rollno, email } = await req.json()

    const normalizedUsername = (username || '').trim()
    const normalizedName = normalizeName(name || '')
    const normalizedRollno = normalizeRollno(rollno || '')
    const normalizedEmail = (email || '').trim()
    if (normalizedUsername.length < 3) {
      return Response.json({ error: 'Username must be at least 3 characters' }, { status: 400 })
    }

    if (!/^[a-zA-Z0-9_]+$/.test(normalizedUsername)) {
      return Response.json({ error: 'Username can only contain letters, numbers, and underscores' }, { status: 400 })
    }

    if (!normalizedName || !normalizedRollno) {
      return Response.json({ error: 'Name and roll number are required' }, { status: 400 })
    }

    if (isAdminCredentials(normalizedRollno, normalizedName)) {
      return Response.json({ error: 'The admin account should use login directly.' }, { status: 400 })
    }

    const supabase = createServerClient()

    const usersTable = supabase.from('ctf_users') as any
    const { data: createdUser, error: createError } = await usersTable
      .insert({
        username: normalizedUsername,
        name: normalizedName,
        rollno: normalizedRollno,
        email: normalizedEmail || null,
        display_name: normalizedName,
        challenge_points: 0,
        lab_points: 0,
        is_admin: false
      })
      .select()
      .single()

    if (createError) {
      const message = createError.message.includes('duplicate')
        ? 'Username or roll number already exists. Please use different details.'
        : createError.message

      return Response.json({ error: message }, { status: 400 })
    }

    return Response.json({
      success: true,
      user: createdUser,
      redirectTo: '/assessments'
    })
  } catch (error) {
    console.error('Registration error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
