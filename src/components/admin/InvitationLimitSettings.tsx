'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Quota = { used: number; capacity: number | null }

export default function InvitationLimitSettings({ eventId }: { eventId: string }) {
  const [quota, setQuota] = useState<Quota | null>(null)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [denied, setDenied] = useState(false)

  const request = useCallback(async (capacity: number | null, expected: number | null) => {
    setBusy(true)
    setSaved(false)
    setError('')
    try {
      const { data, error: failure } = await createClient().rpc('manage_invitation_limit', {
        p_event_id: eventId, p_capacity: capacity, p_expected: expected,
      })
      if (failure?.code === '42501') {
        setDenied(true)
        return
      }
      if (failure || !data) {
        setError(failure?.message || 'Impossible de lire le plafond.')
        return
      }
      const current = data as Quota
      setQuota(current)
      setDraft(current.capacity === null ? '' : String(current.capacity))
      setSaved(capacity !== null)
    } catch {
      setError('Connexion interrompue. Actualisez pour vérifier le plafond enregistré.')
    } finally {
      setBusy(false)
    }
  }, [eventId])

  useEffect(() => { void request(null, null) }, [request])

  if (denied) return null
  const target = Number(draft)
  const valid = /^\d+$/.test(draft) && Number.isSafeInteger(target) && target <= 2147483647
  const below = quota && valid && target < quota.used
  const disabled = busy || !valid || !!below || target === quota?.capacity
  return (
    <section aria-label="Plafond des invitations" style={{ padding: 20, borderRadius: 16, border: '1px solid rgba(201,169,110,.32)', color: 'white', background: 'rgba(201,169,110,.05)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <h3 style={{ fontSize: '1rem', color: 'var(--gold-light)' }}>Plafond des invitations</h3>
        <button type="button" disabled={busy} onClick={() => void request(null, null)}
          style={{ color: '#ddd', background: 'none', border: 0, cursor: 'pointer', textDecoration: 'underline' }}>Actualiser</button>
      </div>
      {busy && !quota && <p>Chargement…</p>}
      {quota && <>
        <dl style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 32px', margin: '18px 0' }}>
          {[
            ['Plafond actuel', quota.capacity ?? 'Non défini'],
            ['Créées', quota.used],
            ['Restantes', quota.capacity === null ? '—' : quota.capacity - quota.used],
          ].map(([title, value]) => (
            <div key={title}><dt style={{ color: '#ddd', fontSize: 13 }}>{title}</dt>
              <dd style={{ margin: 0, fontSize: 21 }}>{value}</dd></div>
          ))}
        </dl>
        <label htmlFor="capacity" style={{ fontSize: 14 }}>Nouveau plafond pour ce mariage</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '8px 0' }}>
          <input id="capacity" type="number" inputMode="numeric" min={quota.used} max={2147483647} step={1}
            disabled={busy} value={draft} onChange={e => { setDraft(e.target.value); setSaved(false); setError('') }}
            style={{ width: 130, padding: 10, borderRadius: 10, color: 'white', background: '#161616', border: '1px solid #76674b' }} />
          <button type="button" disabled={disabled} onClick={() => void request(target, quota.capacity)}
            style={{ padding: '10px 16px', borderRadius: 10, background: 'var(--gold-light)', color: '#19150e', border: 0, opacity: disabled ? .55 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}>
            {busy ? 'Mise à jour…' : 'Enregistrer le plafond'}
          </button>
        </div>
        <p style={{ fontSize: 13, color: '#ddd' }}>
          {below ? `Minimum autorisé : ${quota.used} invitations déjà créées.`
            : !valid && draft ? 'Saisissez un nombre entier positif ou nul.'
            : valid && target !== quota.capacity ? `Après enregistrement, il restera ${target - quota.used} invitations disponibles.`
            : 'Une invitation pour deux personnes compte pour une seule invitation.'}
        </p>
      </>}
      {saved && <p role="status" style={{ color: '#a1e3b9', marginTop: 10 }}>Plafond enregistré.</p>}
      {error && <p role="alert" style={{ color: '#ffbdbd', marginTop: 10 }}>{error}</p>}
    </section>
  )
}
