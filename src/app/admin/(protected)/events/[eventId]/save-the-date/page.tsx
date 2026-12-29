import { notFound } from 'next/navigation'
import { requireEventAccess } from '@/lib/access'
import { createClient } from '@/lib/supabase/server'
import SaveTheDateClient, { type Answer } from '@/components/admin/SaveTheDateClient'
import { readConfig } from '@/lib/save-the-date/config'

/* eslint-disable @typescript-eslint/no-explicit-any */

export default async function SaveTheDateAdminPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params
  const { db: admin, superadmin, denied } = await requireEventAccess(eventId, ['save_the_date'])
  if (denied) notFound()
  const db = (await createClient()) as any

  const [{ data: event }, { data: page }, { data: answers, error }] = await Promise.all([
    admin.from('events').select('id, groom_name, bride_name, event_date').eq('id', eventId).maybeSingle(),
    db.from('save_the_dates').select('token, enabled, config').eq('event_id', eventId).maybeSingle(),
    db.from('save_the_date_responses')
      .select('id, full_name, phone, side, days, party, wish, attending, guest_id, created_at')
      .eq('event_id', eventId).order('created_at', { ascending: false }).limit(3000),
  ])
  if (!event) notFound()

  const config = readConfig(page?.config, { groom: event.groom_name, bride: event.bride_name, date: String(event.event_date).slice(0, 10) })
  return (
    <SaveTheDateClient
      eventId={eventId}
      admin={superadmin}
      names={`${config.name1} & ${config.name2}`}
      dates={config.events.map(item => item.date)}
      askDays={config.askDays}
      askReply={config.askReply}
      link={page ? { token: page.token, enabled: page.enabled } : null}
      initialAnswers={(answers ?? []) as Answer[]}
      loadError={Boolean(error)}
    />
  )
}
