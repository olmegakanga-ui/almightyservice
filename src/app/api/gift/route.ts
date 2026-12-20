/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { guestId, eventId, giftType } = await request.json()

    if (!guestId || !eventId || !giftType) {
      return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
    }

    if (!['envelope', 'present'].includes(giftType)) {
      return NextResponse.json({ error: 'Type invalide' }, { status: 400 })
    }

    const supabase = await createClient()
    const db = supabase as any

    const { data: event, error: readError } = await db.from('events')
      .select('gift_options, sections_order').eq('id', eventId).eq('status', 'active').single()
    if (readError || !event ||
        (Array.isArray(event.sections_order) && !event.sections_order.includes('gift')) ||
        (Array.isArray(event.gift_options) && !event.gift_options.includes(giftType))) {
      return NextResponse.json({ error: 'Option indisponible' }, { status: 400 })
    }
    const { data: guest } = await db.from('guests').select('id')
      .eq('event_id', eventId).eq('id', guestId).single()
    if (!guest) return NextResponse.json({ error: 'Invité introuvable' }, { status: 404 })

    const { error } = await db
      .from('gift_choices')
      .upsert(
        {
          guest_id:  guestId,
          event_id:  eventId,
          gift_type: giftType,
        },
        { onConflict: 'guest_id' }
      )

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, giftType })

  } catch (err) {
    console.error('Erreur API gift:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}