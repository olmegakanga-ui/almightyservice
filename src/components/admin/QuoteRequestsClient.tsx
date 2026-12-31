'use client'

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { whatsappLink } from '@/lib/contact'
import { SERVICES } from '@/lib/services'
import styles from './QuoteRequests.module.css'

export interface QuoteRequest {
  id: string
  service: string
  full_name: string
  phone: string
  event_date: string | null
  message: string
  status: 'new' | 'contacted' | 'closed'
  created_at: string
}

const STATUS = [['new', 'À rappeler'], ['contacted', 'Contacté'], ['closed', 'Terminé']] as const
const serviceName = (id: string) => SERVICES.find(s => s.id === id)?.name ?? id
const received = (iso: string) => new Date(iso).toLocaleString('fr-FR', {
  day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Kinshasa',
})

export default function QuoteRequestsClient({ initial, failed }: { initial: QuoteRequest[]; failed: boolean }) {
  const [rows, setRows]     = useState(initial)
  const [filter, setFilter] = useState<QuoteRequest['status'] | 'all'>('all')
  const [error, setError]   = useState(failed ? 'Les demandes n’ont pas pu être chargées. Actualisez la page.' : '')

  const table = () => (createClient() as any).from('quote_requests')

  const setStatus = async (row: QuoteRequest, status: QuoteRequest['status']) => {
    if (row.status === status) return
    setError('')
    const { data, error: failure } = await table().update({ status }).eq('id', row.id).select('id')
    if (failure || !data?.length) { setError('Le changement n’a pas été enregistré.'); return }
    setRows(list => list.map(r => (r.id === row.id ? { ...r, status } : r)))
  }

  const remove = async (row: QuoteRequest) => {
    if (!window.confirm(`Supprimer définitivement la demande de ${row.full_name} ?`)) return
    setError('')
    const { data, error: failure } = await table().delete().eq('id', row.id).select('id')
    if (failure || !data?.length) { setError('La demande n’a pas été supprimée.'); return }
    setRows(list => list.filter(r => r.id !== row.id))
  }

  const count = (s: string) => rows.filter(r => r.status === s).length
  const shown = rows.filter(r => filter === 'all' || r.status === filter)

  return (
    <div className={styles.page}>
      <h1>Demandes de devis</h1>
      <div className={styles.filters}>
        <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>Toutes ({rows.length})</button>
        {STATUS.map(([key, name]) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{name} ({count(key)})</button>
        ))}
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {!shown.length && !failed && (
        <p className={styles.empty}>{rows.length ? 'Aucune demande dans cette catégorie.' : 'Aucune demande pour le moment. Elles arriveront ici depuis la page « Demander un devis » du site.'}</p>
      )}
      <ul className={styles.list}>
        {shown.map(row => (
          <li key={row.id} className={row.status === 'new' ? styles.fresh : undefined}>
            <div className={styles.head}>
              <h2>{row.full_name}</h2>
              <span>{received(row.created_at)}</span>
            </div>
            <p className={styles.service}>
              {serviceName(row.service)}
              {row.event_date && `, pour le ${row.event_date.split('-').reverse().join('/')}`}
            </p>
            {row.message && <p className={styles.message}>{row.message}</p>}
            <div className={styles.actions}>
              <a href={whatsappLink(`Bonjour ${row.full_name}, ici Almighty Service. Nous avons bien reçu votre demande : ${serviceName(row.service)}.`, row.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <a href={`tel:${row.phone}`}>{row.phone}</a>
              <select aria-label={`État de la demande de ${row.full_name}`} value={row.status} onChange={e => setStatus(row, e.target.value as QuoteRequest['status'])}>
                {STATUS.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
              <button type="button" onClick={() => remove(row)}>Supprimer</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
