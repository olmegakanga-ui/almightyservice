/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server'
import { requireEventAccess } from '@/lib/access'
import { sendWhatsAppMessage } from '@/lib/whatsapp/service'
import { isSmsConfigured, sendSmsMessage } from '@/lib/sms/service'
import { j1SmsTemplate } from '@/lib/sms/templates'
import {
  invitationTemplate,
  reminderTemplate,
  dayOfTemplate,
  formatDate,
  formatTime,
} from '@/lib/whatsapp/templates'

export async function POST(request: NextRequest) {
  try {
    const { guestId, eventId, messageType } = await request.json()

    if (!guestId || !eventId || !messageType) {
      return NextResponse.json(
        { error: 'Paramètres manquants' },
        { status: 400 }
      )
    }

    if (messageType === 'RAPPEL_WA' && !isSmsConfigured()) {
      return NextResponse.json(
        { error: 'Configuration de l’API SMS Africa’s Talking requise.' },
        { status: 503 }
      )
    }

    const { db, denied } = await requireEventAccess(eventId, [])
    if (denied) return denied

    // Charger l'invité
    const { data: guest } = await db
      .from('guests')
      .select('id, full_name, phone, invitation_token')
      .eq('id', guestId)
      .eq('event_id', eventId)
      .single()

    if (!guest) {
      return NextResponse.json(
        { error: 'Invité introuvable' },
        { status: 404 }
      )
    }

    // Charger l'événement avec l'image
    const { data: event } = await db
      .from('events')
      .select('groom_name, bride_name, groom_full_name, bride_full_name, event_date, event_time, venue_name, background_image_url, gift_preference_message, gift_message_channels')
      .eq('id', eventId)
      .single()

    if (!event) {
      return NextResponse.json(
        { error: 'Événement introuvable' },
        { status: 404 }
      )
    }

    // Noms utilisés dans les messages WhatsApp — complets si renseignés,
    // sinon les prénoms affichés sur l'invitation.
    const groomLabel = (event.groom_full_name || '').trim() || event.groom_name
    const brideLabel = (event.bride_full_name || '').trim() || event.bride_name

    // Construire l'URL d'invitation
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://almightyservice.vercel.app'
    const invitationUrl = `${baseUrl}/invitation/${guest.invitation_token}`

    // Données du template
    const templateData = {
      guestName:     guest.full_name,
      groomName:     groomLabel,
      brideName:     brideLabel,
      eventDate:     formatDate(event.event_date),
      eventTime:     event.event_time ?? formatTime(event.event_date),
      venueName:     event.venue_name,
      invitationUrl,
      imageUrl:      event.background_image_url ?? undefined,
      giftPreferenceMessage: Array.isArray(event.gift_message_channels) && event.gift_message_channels.includes(messageType)
        ? event.gift_preference_message ?? undefined
        : undefined,
    }

    // Choisir le template texte selon le type
    let messageText: string
    switch (messageType) {
      case 'INVITATION': messageText = invitationTemplate(templateData);   break
      case 'RELANCE':    messageText = reminderTemplate(templateData);     break
      case 'RAPPEL_WA':  messageText = j1SmsTemplate({
        guestName: guest.full_name,
        groomName: event.groom_name,
        brideName: event.bride_name,
        eventTime: templateData.eventTime,
        venueName: event.venue_name,
      }); break
      case 'MERCI':      messageText = dayOfTemplate(templateData);        break
      default:           messageText = invitationTemplate(templateData)
    }

    // Enregistrer le message en DB
    const { data: waMessage } = await db
      .from('whatsapp_messages')
      .insert({
        guest_id:     guestId,
        event_id:     eventId,
        type:         messageType,
        status:       'pending',
        message_text: messageText,
        sent_at:      new Date().toISOString(),
      })
      .select('id')
      .single()

    // Le rappel J-1 part par SMS ; les autres messages restent sur WhatsApp.
    const result = messageType === 'RAPPEL_WA'
      ? await sendSmsMessage(guest.phone, messageText)
      : await sendWhatsAppMessage(
          guest.phone,
          messageText,
          messageType === 'INVITATION' ? templateData : undefined
        )

    // Mettre à jour le statut
    await db
      .from('whatsapp_messages')
      .update({
        status:        result.success ? 'sent' : 'failed',
        wa_message_id: result.messageId ?? null,
        error_message: result.error ?? null,
      })
      .eq('id', waMessage?.id)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error ?? 'Échec envoi' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success:   true,
      messageId: result.messageId,
      phone:     guest.phone,
      preview:   messageText.substring(0, 100) + '...',
    })

  } catch (err) {
    console.error('Erreur API WhatsApp send:', err)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
