import 'server-only'
import { cache } from 'react'
import { createAdminClient } from '@/lib/supabase/admin'
import { readConfig } from './config'

/* eslint-disable @typescript-eslint/no-explicit-any */

export const TOKEN = /^[a-z0-9-]{6,80}$/

export const loadSaveTheDate = cache(async (token: string) => {
  if (!TOKEN.test(token)) return null
  const db = createAdminClient() as any
  const { data } = await db
    .from('save_the_dates')
    .select('event_id, enabled, config, events!inner(groom_name, bride_name, event_date, status)')
    .eq('token', token)
    .maybeSingle()
  if (!data || data.events.status === 'archived') return null
  return {
    eventId: data.event_id as string,
    enabled: data.enabled as boolean,
    config: readConfig(data.config, {
      groom: data.events.groom_name, bride: data.events.bride_name, date: String(data.events.event_date).slice(0, 10),
    }),
  }
})
