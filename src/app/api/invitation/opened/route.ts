import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const token = body?.token
  const stage = body?.stage

  if (typeof token !== 'string' || !token || token.length > 128 || !['link', 'view'].includes(stage)) {
    return NextResponse.json({ error: 'Paramètres invalides' }, { status: 400 })
  }

  const supabase = await createClient()

  // Un aperçu ouvert depuis l'administration ne compte pas comme une ouverture.
  const { data: { user } } = await supabase.auth.getUser()
  if (user) return NextResponse.json({ recorded: false })

  const db = createAdminClient() as any

  // Seule la première date est conservée.
  const columns = stage === 'view' ? ['link_opened_at', 'invitation_viewed_at'] : ['link_opened_at']
  const now = new Date().toISOString()
  for (const column of columns) {
    const { error } = await db
      .from('guests')
      .update({ [column]: now })
      .eq('invitation_token', token)
      .is(column, null)
    if (error) {
      console.error('Erreur suivi ouverture:', error.message)
      return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
  }

  return NextResponse.json({ recorded: true })
}
