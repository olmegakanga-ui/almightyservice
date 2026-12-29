'use client'

import { useState } from 'react'
import { Check, Copy, Loader, Share2, Trash2, UserPlus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { publicOrigin } from '@/lib/public-origin'
import styles from './SaveTheDate.module.css'

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface Access { id: string; full_name: string; access_token: string; last_login_at: string | null }

const FIELDS = 'id, full_name, access_token, last_login_at'

export default function SaveTheDateAccess({ eventId, names, initialUsers }: { eventId: string; names: string; initialUsers: Access[] }) {
  const [users, setUsers] = useState(initialUsers)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState('')
  const [error, setError] = useState('')

  const link = (user: Access) => `${publicOrigin()}/admin/access/${user.access_token}`

  const copy = async (user: Access) => {
    try {
      await navigator.clipboard.writeText(link(user))
      setCopied(user.id)
      setTimeout(() => setCopied(''), 2000)
    } catch { window.prompt('Copiez ce lien :', link(user)) }
  }

  const add = async (event: React.FormEvent) => {
    event.preventDefault()
    const full_name = name.trim()
    if (!full_name) { setError('Écrivez le nom de la personne.'); return }
    setBusy(true); setError('')
    // Compte propre à cet accès, distinct de celui du mariage. Aucun e-mail n'y est envoyé.
    const email = `save-the-date-${crypto.getRandomValues(new Uint8Array(8)).reduce((text, n) => text + n.toString(16).padStart(2, '0'), '')}@acces.almightyservice.com`
    const { data, error: failure } = await (createClient() as any)
      .from('event_users').insert({ event_id: eventId, email, role: 'save_the_date', full_name }).select(FIELDS).single()
    setBusy(false)
    if (failure || !data) { setError('L’accès n’a pas été créé. Réessayez.'); return }
    setUsers(list => [...list, data])
    setName('')
  }

  const remove = async (user: Access) => {
    if (!window.confirm(`Retirer l’accès de ${user.full_name} ? Son lien ne fonctionnera plus.`)) return
    setError('')
    const { data, error: failure } = await (createClient() as any)
      .from('event_users').delete().eq('id', user.id).eq('role', 'save_the_date').select('id')
    if (failure || !data?.length) setError('L’accès n’a pas été retiré. Réessayez.')
    else setUsers(list => list.filter(item => item.id !== user.id))
  }

  return (
    <div className={styles.settings}>
      <p className={styles.help}>Ce lien ouvre seulement les réponses du save the date. Il est différent de l’accès du mariage, qui ne montre plus ces réponses. Donnez-le uniquement aux mariés.</p>

      <form className={styles.add} onSubmit={add}>
        <label className={styles.field}>Nom de la personne<input type="text" maxLength={60} value={name} placeholder={names} onChange={e => setName(e.target.value)} /></label>
        <button className={styles.gold} disabled={busy}>{busy ? <Loader size={16} className={styles.spin} /> : <UserPlus size={16} />} Créer l’accès</button>
      </form>
      {error && <p className={styles.error} role="alert">{error}</p>}

      {!users.length && <p className={styles.empty}>Aucun accès pour le moment.</p>}
      <ul className={styles.list}>
        {users.map(user => (
          <li key={user.id}>
            <div className={styles.who}>
              <b>{user.full_name}</b>
              <span>{user.last_login_at ? `Lien utilisé le ${new Date(user.last_login_at).toLocaleDateString('fr-FR')}` : 'Lien pas encore utilisé'}</span>
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.button} onClick={() => copy(user)}>{copied === user.id ? <><Check size={15} /> Copié</> : <><Copy size={15} /> Copier</>}</button>
              <button type="button" className={styles.button} onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${user.full_name}, voici votre lien personnel pour voir les réponses à votre save the date : ${link(user)}`)}`, '_blank', 'noopener')}><Share2 size={15} /> WhatsApp</button>
              <button type="button" className={styles.trash} onClick={() => remove(user)} aria-label={`Retirer l’accès de ${user.full_name}`}><Trash2 size={16} /></button>
            </div>
          </li>
        ))}
      </ul>
      <p className={styles.help}>N’ouvrez pas ce lien dans votre propre navigateur : il remplacerait votre connexion d’administrateur. Pour l’essayer, utilisez une fenêtre de navigation privée.</p>
    </div>
  )
}
