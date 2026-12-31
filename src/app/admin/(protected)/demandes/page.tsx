/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/lib/supabase/server'
import QuoteRequestsClient, { type QuoteRequest } from '@/components/admin/QuoteRequestsClient'

export default async function QuoteRequestsPage() {
  const db = (await createClient()) as any
  const { data, error } = await db.from('quote_requests')
    .select('id, service, full_name, phone, event_date, message, status, created_at')
    .order('created_at', { ascending: false }).limit(500)
  if (error) console.error('Demandes de devis:', error.message)
  return <QuoteRequestsClient initial={(data ?? []) as QuoteRequest[]} failed={!!error} />
}
