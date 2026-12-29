import { notFound } from 'next/navigation'
import { requireEventAccess } from '@/lib/access'
import SaveTheDateAccess, { type Access } from '@/components/admin/SaveTheDateAccess'
import SaveTheDateHeader from '@/components/admin/SaveTheDateHeader'
import styles from '@/components/admin/SaveTheDate.module.css'

export default async function SaveTheDateAccessPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params
  const { db, denied } = await requireEventAccess(eventId, [])
  if (denied) notFound()
  const [{ data: event }, { data: users }] = await Promise.all([
    db.from('events').select('groom_name, bride_name').eq('id', eventId).maybeSingle(),
    db.from('event_users').select('id, full_name, access_token, last_login_at').eq('event_id', eventId).eq('role', 'save_the_date').order('created_at'),
  ])
  if (!event) notFound()

  return (
    <div className={styles.page}>
      <SaveTheDateHeader eventId={eventId} names={`${event.groom_name} & ${event.bride_name}`} admin />
      <SaveTheDateAccess eventId={eventId} names={`${event.groom_name} & ${event.bride_name}`} initialUsers={(users ?? []) as Access[]} />
    </div>
  )
}
