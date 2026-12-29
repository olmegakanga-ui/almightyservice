import { notFound } from 'next/navigation'
import { requireEventAccess } from '@/lib/access'
import SaveTheDateHeader from '@/components/admin/SaveTheDateHeader'
import SaveTheDateSettings from '@/components/admin/SaveTheDateSettings'
import styles from '@/components/admin/SaveTheDate.module.css'

export default async function SaveTheDateSettingsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params
  const { db, denied } = await requireEventAccess(eventId, [])
  if (denied) notFound()
  const { data: event } = await db.from('events').select('groom_name, bride_name, event_date').eq('id', eventId).maybeSingle()
  if (!event) notFound()

  return (
    <div className={styles.page}>
      <SaveTheDateHeader eventId={eventId} names={`${event.groom_name} & ${event.bride_name}`} admin />
      <SaveTheDateSettings eventId={eventId} groom={event.groom_name} bride={event.bride_name} date={String(event.event_date).slice(0, 10)} />
    </div>
  )
}
