import { createHmac } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { requireEventAccess } from '@/lib/access'
import { createAdminClient } from '@/lib/supabase/admin'
import { normalizePhone } from '@/lib/save-the-date/config'
import { loadSaveTheDate } from '@/lib/save-the-date/load'

/* eslint-disable @typescript-eslint/no-explicit-any */

// Les opérateurs mobiles partagent une même adresse entre beaucoup d'abonnés :
// la limite par adresse reste large, elle n'arrête que les envois automatiques.
const MAX_PER_ADDRESS_HOUR = 150
const MAX_PER_EVENT = 3000

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  if (!body || typeof body.token !== 'string') return fail('Paramètres invalides', 400)

  const page = await loadSaveTheDate(body.token)
  if (!page) return fail('Cette page n’est plus disponible.', 404)
  if (!page.enabled) {
    const { denied } = await requireEventAccess(page.eventId, ['save_the_date'])
    if (denied) return fail('Cette page n’est pas encore ouverte.', 404)
  }

  if (!page.config.askReply) return fail('Les mariés ne prennent pas de réponses pour le moment.', 403)

  // Champ invisible : seul un robot le remplit.
  if (body.website) return NextResponse.json({ success: true })

  const name = typeof body.name === 'string'
    ? body.name.normalize('NFC').replace(/[\p{C}<>]/gu, ' ').replace(/\s+/g, ' ').trim() : ''
  if (name.length < 3 || name.length > 80 || !/\p{L}/u.test(name)) return fail('Écrivez votre nom complet.', 400)
  // « Je ne pourrai pas venir » : le nom et le côté suffisent, pas de téléphone.
  const attending = body.attending !== false
  const phone = attending ? normalizePhone(body.phone) : ''
  if (phone === null) return fail('Vérifiez votre numéro de téléphone.', 400)
  if (!['HOMME', 'FEMME'].includes(body.side)) return fail('Choisissez le côté du marié ou de la mariée.', 400)
  // Souhait de l'invité ; la décision (party) reste aux mariés.
  const wish = attending ? body.wish : null
  if (attending && !['solo', 'couple'].includes(wish)) return fail('Dites-nous si vous venez seul(e) ou en couple.', 400)

  const days: number[] = attending && page.config.askDays && Array.isArray(body.days)
    ? [1, 2].filter(day => body.days.includes(day)) : []
  if (attending && page.config.askDays && !days.length) return fail('Choisissez au moins un jour.', 400)

  const db = createAdminClient() as any
  const address = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? ''
  const ip_hash = address
    ? createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY!).update(address).digest('hex').slice(0, 24) : null

  const count = () => db.from('save_the_date_responses').select('id', { count: 'exact', head: true }).eq('event_id', page.eventId)
  const [total, recent] = await Promise.all([
    count(),
    ip_hash ? count().eq('ip_hash', ip_hash).gte('created_at', new Date(Date.now() - 3600_000).toISOString()) : { count: 0 },
  ])
  if (total.error || recent.error) {
    console.error('Erreur save the date:', (total.error ?? recent.error).message)
    return fail('Votre réponse n’a pas pu être enregistrée. Réessayez.', 500)
  }
  if (recent.count >= MAX_PER_ADDRESS_HOUR || total.count >= MAX_PER_EVENT) {
    return fail('Trop de réponses en ce moment. Réessayez dans une heure.', 429)
  }

  // Même nom et même numéro : la réponse est mise à jour, pas doublée.
  const { error } = await db.from('save_the_date_responses').upsert({
    event_id: page.eventId, full_name: name, name_key: name.toLocaleLowerCase('fr'), phone, side: body.side, days, ip_hash, attending, wish,
    // Une absence efface le choix solo ou couple ; un « oui » n'y touche pas.
    ...(attending ? {} : { party: null }),
  }, { onConflict: 'event_id,phone,name_key' })
  if (error) {
    console.error('Erreur save the date:', error.message)
    return fail('Votre réponse n’a pas pu être enregistrée. Réessayez.', 500)
  }
  return NextResponse.json({ success: true })
}
