'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCheck, Download, Loader, RefreshCw, Trash2, UserPlus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatDay } from '@/lib/save-the-date/config'
import SaveTheDateHeader from './SaveTheDateHeader'
import SaveTheDateLink from './SaveTheDateLink'
import styles from './SaveTheDate.module.css'

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface Answer {
  id: string
  full_name: string
  phone: string
  side: 'HOMME' | 'FEMME'
  days: number[]
  party: 'solo' | 'couple' | null
  wish: 'solo' | 'couple' | null
  attending: boolean
  guest_id: string | null
  created_at: string
}

interface Props {
  eventId: string
  admin: boolean
  names: string
  dates: string[]
  askDays: boolean
  askReply: boolean
  link: { token: string; enabled: boolean } | null
  initialAnswers: Answer[]
  loadError: boolean
}

const FILTERS = [
  ['all', 'Toutes'], ['todo', 'À décider'], ['solo', 'Solo'], ['couple', 'Couple'], ['HOMME', 'Côté marié'], ['FEMME', 'Côté mariée'], ['no', 'Ne viennent pas'],
] as const
type Filter = typeof FILTERS[number][0]

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const shortDay = (date: string) => formatDay(date, { day: 'numeric', month: 'short' })

export default function SaveTheDateClient({ eventId, admin, names, dates, askDays, askReply, link, initialAnswers, loadError }: Props) {
  const router = useRouter()
  const [answers, setAnswers] = useState(initialAnswers)
  const [source, setSource] = useState(initialAnswers)
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState(loadError ? 'Impossible de charger les réponses. Actualisez la page.' : '')

  // Nouvelles données du serveur après « Actualiser »
  if (source !== initialAnswers) { setSource(initialAnswers); setAnswers(initialAnswers) }

  const samePhone = useMemo(() => {
    const seen = new Map<string, number>()
    answers.forEach(a => { if (a.phone) seen.set(a.phone, (seen.get(a.phone) ?? 0) + 1) })
    return seen
  }, [answers])

  const sameName = useMemo(() => {
    const seen = new Map<string, number>()
    answers.forEach(a => seen.set(plain(a.full_name), (seen.get(plain(a.full_name)) ?? 0) + 1))
    return seen
  }, [answers])

  const total = (test: (a: Answer) => boolean) => answers.filter(test).length
  const solo = total(a => a.party === 'solo'), couple = total(a => a.party === 'couple'), yes = total(a => a.attending), todo = yes - solo - couple
  const ready = total(a => a.party !== null && !a.guest_id)
  const open = answers.filter(a => a.attending && !a.guest_id && a.party === null && a.wish)
  const seatsOn = (day: number) => answers.reduce((sum, a) => sum + (a.days.includes(day) ? (a.party === 'couple' ? 2 : a.party === 'solo' ? 1 : 0) : 0), 0)

  const query = plain(search.trim())
  const digits = search.replace(/\D/g, '').replace(/^0/, '')
  const visible = answers.filter(a =>
    (filter === 'all' || (filter === 'no' ? !a.attending : filter === 'todo' ? a.attending && a.party === null : a.party === filter || a.side === filter))
    && (!query || plain(a.full_name).includes(query) || (digits.length > 2 && a.phone.includes(digits))))

  const decide = async (answer: Answer, party: Answer['party']) => {
    setError(''); setNotice('')
    setAnswers(list => list.map(a => (a.id === answer.id ? { ...a, party } : a)))
    const { data, error: failure } = await (createClient() as any)
      .from('save_the_date_responses').update({ party }).eq('id', answer.id).select('id')
    if (failure || !data?.length) {
      setAnswers(list => list.map(a => (a.id === answer.id ? { ...a, party: answer.party } : a)))
      setError(`Le choix pour ${answer.full_name} n’a pas été enregistré. Réessayez.`)
    }
  }

  // Reprend le choix des invités pour toutes les réponses pas encore décidées.
  const acceptWishes = async () => {
    const pairs = open.filter(a => a.wish === 'couple').length
    if (!window.confirm(`Accepter le choix de ${open.length} invité${open.length > 1 ? 's' : ''} (${open.length - pairs} solo, ${pairs} couple${pairs > 1 ? 's' : ''}) ? Vous pourrez encore modifier chaque réponse.`)) return
    setBusy(true); setError(''); setNotice('')
    const db = createClient() as any
    const results = await Promise.all((['solo', 'couple'] as const).map(party => db.from('save_the_date_responses')
      .update({ party }).eq('event_id', eventId).eq('attending', true).eq('wish', party).is('party', null).is('guest_id', null).select('id')))
    setBusy(false)
    if (results.some(r => r.error)) setError('Certains choix n’ont pas été enregistrés. Réessayez.')
    const saved = new Set(results.flatMap(r => (r.data ?? []).map((row: { id: string }) => row.id)))
    setAnswers(list => list.map(a => (saved.has(a.id) ? { ...a, party: a.wish } : a)))
  }

  const remove = async (answer: Answer) => {
    if (!window.confirm(`Supprimer la réponse de ${answer.full_name} ?${answer.guest_id ? ' La personne restera dans la liste des invités.' : ''}`)) return
    setError(''); setNotice('')
    const { data, error: failure } = await (createClient() as any)
      .from('save_the_date_responses').delete().eq('id', answer.id).select('id')
    if (failure || !data?.length) setError('La réponse n’a pas été supprimée. Réessayez.')
    else setAnswers(list => list.filter(a => a.id !== answer.id))
  }

  const convert = async () => {
    if (!window.confirm(`Ajouter ${ready} réponse${ready > 1 ? 's' : ''} à la liste des invités ? Aucun message ne sera envoyé.`)) return
    setBusy(true); setError(''); setNotice('')
    const { data, error: failure } = await (createClient() as any).rpc('add_save_the_date_guests', { p_event_id: eventId })
    setBusy(false)
    if (failure) { setError(failure.message || 'L’ajout a échoué. Aucun invité n’a été ajouté.'); return }
    setNotice(`${data.added} invité${data.added > 1 ? 's' : ''} ajouté${data.added > 1 ? 's' : ''}.${data.linked ? ` ${data.linked} étai${data.linked > 1 ? 'ent' : 't'} déjà dans la liste.` : ''} Vous les trouverez dans « Invités ».`)
    router.refresh()
  }

  const exportCsv = () => {
    const cell = (value: string) => `"${(/^[=+\-@\t]/.test(value) && !/^\+\d+$/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`
    const rows = [['Nom', 'Réponse', 'Téléphone', 'Côté', 'Choix de l’invité', 'Décision des mariés', ...(askDays ? ['Jours'] : []), 'Répondu le', 'Dans la liste des invités']]
    answers.forEach(a => rows.push([a.full_name, a.attending ? 'Oui' : 'Non', a.phone, a.side === 'HOMME' ? 'Marié' : 'Mariée', a.wish === 'solo' ? 'Solo' : a.wish === 'couple' ? 'Couple' : '', a.party === 'solo' ? 'Solo' : a.party === 'couple' ? 'Couple' : a.attending ? 'À décider' : '',
      ...(askDays ? [a.days.map(d => shortDay(dates[d - 1])).join(' + ')] : []), new Date(a.created_at).toLocaleDateString('fr-FR'), a.guest_id ? 'Oui' : 'Non']))
    const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map(row => row.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'save-the-date-reponses.csv'
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className={styles.page}>
      <SaveTheDateHeader eventId={eventId} names={names} admin={admin} />

      {link
        ? <SaveTheDateLink token={link.token} enabled={link.enabled} names={names} reply={askReply} />
        : <p className={styles.empty}>Le save the date n’est pas encore préparé.{admin && ' Commencez par la page Réglages.'}</p>}

      {link && !askReply && <p className={styles.help}>Le RSVP est désactivé : les invités voient le film, sans pouvoir répondre. Les réponses déjà reçues restent ici.{admin && ' Il se réactive dans les Réglages.'}</p>}

      <div className={styles.stats}>
        <div><b>{yes}</b>« oui »</div>
        <div><b>{answers.length - yes}</b>ne viennent pas</div>
        <div><b>{todo}</b>à décider</div>
        <div><b>{solo + 2 * couple}</b>places : {solo} solo, {couple} couple{couple > 1 ? 's' : ''}</div>
        {askDays && <div><b>{seatsOn(1)} / {seatsOn(2)}</b>places le {shortDay(dates[0])} / le {shortDay(dates[1])}</div>}
      </div>

      <div className={styles.row}>
        {admin && (
          <button type="button" className={styles.gold} onClick={convert} disabled={busy || !ready}>
            {busy ? <Loader size={16} className={styles.spin} /> : <UserPlus size={16} />}
            Ajouter aux invités ({ready})
          </button>
        )}
        {open.length > 0 && (
          <button type="button" className={styles.button} onClick={acceptWishes} disabled={busy}><CheckCheck size={15} /> Accepter les choix des invités ({open.length})</button>
        )}
        <button type="button" className={styles.button} onClick={() => router.refresh()}><RefreshCw size={15} /> Actualiser</button>
        <button type="button" className={styles.button} onClick={exportCsv} disabled={!answers.length}><Download size={15} /> Exporter</button>
      </div>
      <p className={styles.help}>Chaque invité indique s’il vient solo ou en couple, et vous décidez{admin && ', puis vous ajoutez les personnes aux invités du mariage'}. Les invités ne voient pas votre décision.</p>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {notice && <p className={styles.notice} role="status">{notice}</p>}

      <input className={styles.search} type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un nom ou un numéro" aria-label="Rechercher un nom ou un numéro" />
      <div className={styles.row} role="group" aria-label="Filtrer les réponses">
        {FILTERS.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={filter === key} className={styles.chip} onClick={() => setFilter(key)}>{label}</button>
        ))}
      </div>

      {!visible.length && <p className={styles.empty}>{answers.length ? 'Aucune réponse ne correspond.' : 'Aucune réponse pour le moment.'}</p>}
      <ul className={styles.list}>
        {visible.map(answer => (
          <li key={answer.id}>
            <div className={styles.who}>
              <b>{answer.full_name}</b>
              <span>
                {answer.phone && <><a href={`https://wa.me/${answer.phone.slice(1)}`} target="_blank" rel="noreferrer">{answer.phone}</a>{' · '}</>}
                {answer.side === 'HOMME' ? 'côté marié' : 'côté mariée'}
                {askDays && answer.days.length > 0 && ` · ${answer.days.map(d => shortDay(dates[d - 1])).join(' et ')}`}
                {answer.wish && ` · souhaite venir ${answer.wish === 'couple' ? 'en couple' : 'solo'}`}
              </span>
              {(samePhone.get(answer.phone) ?? 0) > 1 && <em>Même numéro qu’une autre réponse</em>}
              {(sameName.get(plain(answer.full_name)) ?? 0) > 1 && <em>Même nom qu’une autre réponse</em>}
            </div>
            <div className={styles.actions}>
              {!answer.attending
                ? <span className={styles.absent}>Ne viendra pas{answer.guest_id ? ', mais reste dans les invités' : ''}</span>
                : answer.guest_id
                ? <span className={styles.done}>{answer.party === 'couple' ? 'Couple' : 'Solo'}, dans les invités</span>
                : (
                  <div className={styles.choice} role="group" aria-label={`Solo ou couple pour ${answer.full_name}`}>
                    {(['solo', 'couple'] as const).map(party => (
                      <button key={party} type="button" aria-pressed={answer.party === party} onClick={() => decide(answer, answer.party === party ? null : party)}>
                        {party === 'solo' ? 'Solo' : 'Couple'}
                      </button>
                    ))}
                  </div>
                )}
              <button type="button" className={styles.trash} onClick={() => remove(answer)} aria-label={`Supprimer la réponse de ${answer.full_name}`}><Trash2 size={16} /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
