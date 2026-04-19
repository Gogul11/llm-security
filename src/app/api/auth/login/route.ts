import { NextRequest } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { ADMIN_NAME, ADMIN_ROLLNO, isAdminCredentials, normalizeName, normalizeRollno, normalizeRoomCode } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { rollno, name, roomCode } = await req.json()

    const normalizedRollno = normalizeRollno(rollno || '')
    const normalizedName = normalizeName(name || '')
    const normalizedRoomCode = normalizeRoomCode(roomCode || '')

    if (!normalizedRollno || !normalizedName) {
      return Response.json({ error: 'Roll number and name are required' }, { status: 400 })
    }

    const supabase = createServerClient()

    if (isAdminCredentials(normalizedRollno, normalizedName)) {
      const usersTable = supabase.from('ctf_users') as any
      const { data: existingAdmin, error: fetchError } = await usersTable
        .select('*')
        .eq('rollno', ADMIN_ROLLNO)
        .eq('name', ADMIN_NAME)
        .maybeSingle()

      if (fetchError) {
        return Response.json({ error: fetchError.message }, { status: 500 })
      }

      let adminUser = existingAdmin

      if (!adminUser) {
        const { data: createdAdmin, error: createError } = await usersTable
          .insert({
            username: ADMIN_NAME,
            rollno: ADMIN_ROLLNO,
            name: ADMIN_NAME,
            display_name: ADMIN_NAME,
            is_admin: true
          })
          .select()
          .single()

        if (createError) {
          return Response.json({ error: createError.message }, { status: 500 })
        }

        adminUser = createdAdmin
      } else if (!adminUser.is_admin) {
        const { data: updatedAdmin, error: updateError } = await usersTable
          .update({ is_admin: true, display_name: ADMIN_NAME })
          .eq('id', adminUser.id)
          .select()
          .single()

        if (updateError) {
          return Response.json({ error: updateError.message }, { status: 500 })
        }

        adminUser = updatedAdmin
      }

      return Response.json({
        success: true,
        user: adminUser,
        redirectTo: '/admin'
      })
    }

    if (!normalizedRoomCode) {
      return Response.json({ error: 'Room code is required for student login' }, { status: 400 })
    }

    const roomsTable = supabase.from('rooms') as any
    const { data: room, error: roomError } = await roomsTable
      .select('id')
      .eq('code', normalizedRoomCode)
      .maybeSingle()

    if (roomError) {
      return Response.json({ error: roomError.message }, { status: 500 })
    }

    if (!room) {
      return Response.json({ error: 'Room not found. Please check the room code.' }, { status: 404 })
    }

    const usersTable = supabase.from('ctf_users') as any
    const { data: student, error: studentError } = await usersTable
      .select('*')
      .eq('rollno', normalizedRollno)
      .eq('name', normalizedName)
      .eq('is_admin', false)
      .maybeSingle()

    if (studentError) {
      return Response.json({ error: studentError.message }, { status: 500 })
    }

    if (!student) {
      return Response.json(
        { error: 'No student found with that roll number and name. Please register first.' },
        { status: 404 }
      )
    }

    let resolvedStudent = student

    if (student.room_id && student.room_id !== room.id) {
      return Response.json(
        { error: 'This account belongs to a different room. Please use the correct room code.' },
        { status: 403 }
      )
    }

    if (!student.room_id) {
      const { data: updatedStudent, error: updateError } = await usersTable
        .update({ room_id: room.id })
        .eq('id', student.id)
        .select('*')
        .single()

      if (updateError) {
        return Response.json({ error: updateError.message }, { status: 500 })
      }

      resolvedStudent = updatedStudent
    }

    return Response.json({
      success: true,
      user: resolvedStudent,
      redirectTo: '/assessments'
    })
  } catch (error) {
    console.error('Login error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
