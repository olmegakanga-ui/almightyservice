import 'server-only'
import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import type { UserRole } from '@/lib/auth'

/* eslint-disable @typescript-eslint/no-explicit-any */

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

/**
 * Vérifie que l'appelant est connecté et a un rôle sur ce mariage (ou est
 * superadmin). Le client renvoyé contourne la RLS : toujours filtrer sur eventId.
 */
export async function requireEventAccess(eventId: unknown, roles: UserRole[]) {
  const deny = (error: string, status: number) =>
    ({ db: null, user: null, superadmin: false, denied: NextResponse.json({ error }, { status }) })

  if (typeof eventId !== 'string' || !UUID.test(eventId)) return deny('Paramètres invalides', 400)

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) return deny('Non autorisé', 401)

  const db = createAdminClient() as any
  const { data } = await db.from('event_users').select('event_id, role').eq('email', user.email.toLowerCase())
  const rows = (data ?? []) as { event_id: string; role: UserRole }[]
  const superadmin = rows.some(row => row.role === 'superadmin')
  const allowed = superadmin || rows.some(row => row.event_id === eventId && roles.includes(row.role))
  if (!allowed) return deny('Accès refusé', 403)

  return { db, user, superadmin, denied: null }
}

/**
 * Invité agissant depuis son invitation : son identifiant n'est connu que de la
 * page ouverte avec son lien personnel. Renvoie null si le mariage est inactif.
 */
export async function findInvitedGuest(guestId: unknown, eventId: unknown) {
  if (typeof guestId !== 'string' || !UUID.test(guestId)) return null
  if (typeof eventId !== 'string' || !UUID.test(eventId)) return null

  const db = createAdminClient() as any
  const { data: guest } = await db
    .from('guests')
    .select('id, event_id, invitation_token, events!inner(status)')
    .eq('id', guestId)
    .eq('event_id', eventId)
    .eq('events.status', 'active')
    .maybeSingle()

  return guest ? { db, guest } : null
}
