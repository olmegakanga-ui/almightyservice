import { NextRequest, NextResponse } from 'next/server'
import { findInvitedGuest } from '@/lib/access'
import { signQRToken } from '@/lib/qr-jwt'

export async function POST(request: NextRequest) {
  try {
    const { guestId, eventId } = await request.json()

    if (!guestId || !eventId) {
      return NextResponse.json(
        { error: 'Paramètres manquants' },
        { status: 400 }
      )
    }

    const invited = await findInvitedGuest(guestId, eventId)
    if (!invited) return NextResponse.json({ error: 'Invité introuvable' }, { status: 404 })
    const { guest } = invited

    const jwt = await signQRToken({
      token:   guest.invitation_token,
      guestId: guest.id,
      eventId: guest.event_id,
    })

    return NextResponse.json({ success: true, jwt })

  } catch (err) {
    console.error('Erreur génération QR JWT:', err)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}