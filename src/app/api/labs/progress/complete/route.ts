import { NextRequest } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import type { LabProgress } from '@/lib/database.types'

export async function POST(req: NextRequest) {
  try {
    const { userId, labId } = await req.json()

    if (!userId || !labId) {
      return new Response(
        JSON.stringify({ error: 'Missing userId or labId' }),
        { status: 400 }
      )
    }

    const supabase = createServerClient()
    const labProgressTable = supabase.from('lab_progress') as any

    const { data: existingData, error: fetchError } = await labProgressTable
      .select('*')
      .eq('user_id', userId)
      .eq('lab_id', labId)
      .maybeSingle()

    if (fetchError) {
      return new Response(
        JSON.stringify({ error: fetchError.message }),
        { status: 500 }
      )
    }

    const now = new Date().toISOString()

    const existing = existingData as LabProgress | null

    if (existing?.is_completed) {
      return new Response(
        JSON.stringify({ success: true, data: existing }),
        { status: 200 }
      )
    }

    const payload = {
      user_id: userId,
      lab_id: labId,
      started_at: existing?.started_at || now,
      completed_at: now,
      is_completed: true,
      attempts: (existing?.attempts || 0) + 1
    }

    const query = existing
      ? labProgressTable
          .update(payload)
          .eq('id', existing.id)
      : labProgressTable
          .insert(payload)

    const { data, error } = await query.select().single()

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500 }
      )
    }

    return new Response(
      JSON.stringify({ success: true, data }),
      { status: 200 }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500 }
    )
  }
}
