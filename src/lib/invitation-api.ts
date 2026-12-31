import { DEMO_EVENT_ID } from '@/lib/demo-invitation'
import { recordDemoReply } from '@/lib/demo-replies'

/** Envoie une réponse d'invité. Dans la démonstration, rien ne quitte le téléphone. */
export async function postInvitation(url: string, body: { eventId: string; [key: string]: unknown }): Promise<Response> {
  if (body.eventId === DEMO_EVENT_ID) {
    recordDemoReply(url, body)
    await new Promise(resolve => setTimeout(resolve, 350))
    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
  }
  return fetch(url, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  })
}
