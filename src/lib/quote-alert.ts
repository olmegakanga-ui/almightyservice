import 'server-only'
import { SITE_URL } from '@/lib/contact'

/**
 * Prévient l'équipe par e-mail (service Resend). Sans clé ni adresse
 * configurées, rien n'est envoyé ; un échec ne bloque jamais la demande.
 */
export async function sendQuoteAlert(quote: { service: string; name: string; phone: string; date: string | null; message: string }) {
  const key = process.env.RESEND_API_KEY, to = process.env.QUOTE_ALERT_EMAIL
  if (!key || !to) return
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        from: process.env.QUOTE_ALERT_FROM || 'Almighty Service <onboarding@resend.dev>',
        to: [to],
        subject: `Demande de devis : ${quote.service}, ${quote.name}`,
        text: [quote.name, quote.phone, quote.service, quote.date && `Date : ${quote.date}`, '', quote.message, '', `${SITE_URL}/admin/demandes`]
          .filter(line => line !== null).join('\n'),
      }),
    })
    if (!res.ok) console.error('Alerte devis non envoyée:', res.status)
  } catch (error) {
    console.error('Alerte devis non envoyée:', error instanceof Error ? error.message : error)
  }
}
