import { NextRequest } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { normalizeRoomCode } from '@/lib/auth'

async function requireAdmin(req: NextRequest) {
  const userId = req.headers.get('x-user-id')

  if (!userId) {
    return { error: Response.json({ error: 'Missing user context' }, { status: 401 }) }
  }

  const supabase = createServerClient()
  const usersTable = supabase.from('ctf_users') as any
  const { data: adminUser, error } = await usersTable
    .select('id, is_admin')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    return { error: Response.json({ error: error.message }, { status: 500 }) }
  }

  if (!adminUser?.is_admin) {
    return { error: Response.json({ error: 'Admin access required' }, { status: 403 }) }
  }

  return { supabase, adminId: adminUser.id }
}

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req)
  if ('error' in admin) return admin.error

  const { supabase } = admin

  const roomsTable = supabase.from('rooms') as any
  const usersTable = supabase.from('ctf_users') as any

  const { data: rooms, error: roomsError } = await roomsTable
    .select('*')
    .order('created_at', { ascending: false })

  if (roomsError) {
    return Response.json({ error: roomsError.message }, { status: 500 })
  }

  const { data: users, error: usersError } = await usersTable
    .select('id, username, name, rollno, email, room_id, challenge_points, lab_points, total_flags_captured, total_time_spent, created_at')
    .eq('is_admin', false)
    .not('room_id', 'is', null)
    .order('created_at', { ascending: false })

  if (usersError) {
    return Response.json({ error: usersError.message }, { status: 500 })
  }

  const roomsWithUsers = ((rooms || []) as any[]).map((room) => ({
    ...room,
    users: ((users || []) as any[]).filter((user) => user.room_id === room.id)
  }))

  return Response.json({ success: true, rooms: roomsWithUsers })
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req)
  if ('error' in admin) return admin.error

  const { supabase, adminId } = admin
  const { name, code, description } = await req.json()

  const roomName = (name || '').trim()
  const roomCode = normalizeRoomCode(code || '')
  const roomDescription = (description || '').trim()

  if (!roomName || !roomCode) {
    return Response.json({ error: 'Room name and code are required' }, { status: 400 })
  }

  const roomsTable = supabase.from('rooms') as any
  const { data, error } = await roomsTable
    .insert({
      name: roomName,
      code: roomCode,
      description: roomDescription || null,
      created_by: adminId
    })
    .select()
    .single()

  if (error) {
    const message = error.message.includes('duplicate')
      ? 'Room code already exists. Choose a different one.'
      : error.message

    return Response.json({ error: message }, { status: 400 })
  }

  return Response.json({ success: true, room: data }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin(req)
  if ('error' in admin) return admin.error

  const roomId = req.nextUrl.searchParams.get('roomId')

  if (!roomId) {
    return Response.json({ error: 'Missing roomId' }, { status: 400 })
  }

  const { supabase } = admin
  const roomsTable = supabase.from('rooms') as any

  const { error } = await roomsTable
    .delete()
    .eq('id', roomId)

  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }

  return Response.json({ success: true })
}
