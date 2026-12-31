import { createHmac } from 'node:crypto'
import { after, NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { normalizePhone } from '@/lib/save-the-date/config'
import { sendQuoteAlert } from '@/lib/quote-alert'
import { SERVICES } from '@/lib/services'

/* eslint-disable @typescript-eslint/no-explicit-any */

// Les abonnés mobiles partagent souvent une même adresse : limite large.
const MAX_PER_ADDRESS_HOUR = 20
const MAX_PER_DAY = 300

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })
const clean = (value: unknown) => typeof value === 'string'
  ? value.normalize('NFC').replace(/[^\P{C}\n]/gu, ' ').trim() : ''

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  if (!body) return fail('Paramètres invalides', 400)

  // Champ invisible : seul un robot le remplit.
  if (body.website) return NextResponse.json({ success: true })

  if (!SERVICES.some(s => s.id === body.service)) return fail('Choisissez un service.', 400)
  const full_name = clean(body.name).replace(/\s+/g, ' ')
  if (full_name.length < 2 || full_name.length > 80 || !/\p{L}/u.test(full_name)) return fail('Écrivez votre nom.', 400)
  const phone = normalizePhone(body.phone)
  if (!phone) return fail('Vérifiez votre numéro de téléphone.', 400)
  const message = clean(body.message)
  if (message.length > 1500) return fail('Votre message est trop long.', 400)
  const event_date = body.date || null
  if (event_date !== null && (typeof event_date !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(event_date) || Number.isNaN(Date.parse(event_date)))) {
    return fail('Vérifiez la date.', 400)
  }

  const db = createAdminClient() as any
  const address = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? ''
  const ip_hash = address
    ? createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY!).update(address).digest('hex').slice(0, 24) : null

  const since = (hours: number) => db.from('quote_requests').select('id', { count: 'exact', head: true })
    .gte('created_at', new Date(Date.now() - hours * 3600_000).toISOString())
  const [today, recent] = await Promise.all([since(24), ip_hash ? since(1).eq('ip_hash', ip_hash) : { count: 0 }])
  const oops = 'Votre demande n’a pas pu être enregistrée. Réessayez ou écrivez-nous sur WhatsApp.'
  if (today.error || recent.error) {
    console.error('Erreur devis:', (today.error ?? recent.error).message)
    return fail(oops, 500)
  }
  if (recent.count >= MAX_PER_ADDRESS_HOUR || today.count >= MAX_PER_DAY) {
    return fail('Trop de demandes en ce moment. Écrivez-nous sur WhatsApp.', 429)
  }

  const { error } = await db.from('quote_requests').insert({ service: body.service, full_name, phone, event_date, message, ip_hash })
  if (error) {
    console.error('Erreur devis:', error.message)
    return fail(oops, 500)
  }
  after(() => sendQuoteAlert({
    service: SERVICES.find(s => s.id === body.service)!.name, name: full_name, phone, date: event_date, message,
  }))
  return NextResponse.json({ success: true })
}
