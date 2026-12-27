/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server'
import { requireEventAccess } from '@/lib/access'

export async function PATCH(request: NextRequest) {
  try {
    const { logId, eventId, status } = await request.json()
    if (!logId || !eventId || !['new', 'claimed', 'seated'].includes(status)) {
      return NextResponse.json({ error: 'Paramètres invalides' }, { status: 400 })
    }

    const { db, user, denied } = await requireEventAccess(eventId, ['couple', 'protocole'])
    if (denied) return denied

    const { error } = await db.from('checkin_logs').update({
      orientation_status: status,
      orientation_updated_at: new Date().toISOString(),
      orientation_by: user.email,
    }).eq('id', logId).eq('event_id', eventId).eq('action', 'checkin')

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
