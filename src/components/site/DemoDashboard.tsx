'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DrinksReportClient from '@/components/admin/DrinksReportClient'
import GuestbookReportClient from '@/components/admin/GuestbookReportClient'
import { DEMO_GUESTS, DRINK_CATEGORY, type DemoGuest } from '@/lib/demo-dashboard'
import { readDemoReply } from '@/lib/demo-replies'
import styles from './DemoDashboard.module.css'

const EVENT = { id: 'demo', groom_name: 'Nathan', bride_name: 'Sarah' }
const TABS = [['guests', 'Invités'], ['drinks', 'Boissons'], ['book', 'Livre d’or'], ['day', 'Jour J']] as const
type Tab = typeof TABS[number][0]
const STATUS  = { confirmed: 'Confirmé', declined: 'Décliné', pending: 'En attente' }
const OPENING = { viewed: 'Invitation vue', link: 'Arrêtée à l’enveloppe', none: 'Pas encore vue' }
const FILTERS = [['all', 'Tous'], ['confirmed', 'Confirmés'], ['pending', 'En attente'], ['declined', 'Déclinés']] as const

const persons = (list: DemoGuest[]) => list.reduce((n, g) => n + (g.couple ? 2 : 1), 0)
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function DemoDashboard() {
  const [guests, setGuests]   = useState(DEMO_GUESTS)
  const [tab, setTab]         = useState<Tab>('guests')
  const [filter, setFilter]   = useState<typeof FILTERS[number][0]>('all')
  const [search, setSearch]   = useState('')
  const [arrived, setArrived] = useState<{ id: number; time: string }[]>([])

  // La réponse donnée dans l'invitation d'essai rejoint la liste.
  useEffect(() => {
    const timer = setTimeout(() => {
      const reply = readDemoReply()
      if (!reply) return
      setGuests([{ id: 0, name: reply.name, side: 'FEMME', couple: false, table: 'Orchidée', opening: 'viewed',
        status: reply.status, drinks: reply.drinks, message: reply.message }, ...DEMO_GUESTS])
    }, 0)
    return () => clearTimeout(timer)
  }, [])

  const mine      = guests[0].id === 0
  const confirmed = guests.filter(g => g.status === 'confirmed')
  const shown     = guests.filter(g => (filter === 'all' || g.status === filter) && plain(g.name + ' ' + g.table).includes(plain(search.trim())))
  const selections = useMemo(() => guests.filter(g => g.status !== 'declined').flatMap(g => g.drinks.map(drink => ({
    drink_name: drink, drink_category: DRINK_CATEGORY[drink] ?? '', guests: { full_name: g.name, side: g.side as string },
  }))), [guests])
  const entries = useMemo(() => guests.filter(g => g.message).map(g => ({
    message: g.message, created_at: new Date().toISOString(), guests: { full_name: g.name, side: g.side as string },
  })), [guests])

  const checkIn = (guest: DemoGuest) => {
    const now = new Date()
    setArrived(list => [{ id: guest.id, time: `${now.getHours()}h${String(now.getMinutes()).padStart(2, '0')}` }, ...list])
  }
  const arrivedIds = arrived.map(a => a.id)
  const here = persons(confirmed.filter(g => arrivedIds.includes(g.id)))
  const last = arrived[0] && guests.find(g => g.id === arrived[0].id)

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Link href="/" className={styles.logo}>
          <Image src="/images/symbole-almighty-service.webp" alt="Almighty Service, accueil" width={600} height={547} sizes="44px" />
        </Link>
        <div>
          <h1>Le mariage de Sarah et Nathan</h1>
          <p>Tableau de bord d’essai, invités fictifs</p>
        </div>
      </header>

      <nav className={styles.tabs} aria-label="Parties du tableau de bord">
        {TABS.map(([key, name]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>{name}</button>
        ))}
      </nav>

      <main className={styles.main}>
        {tab === 'guests' && (
          <>
            {mine
              ? <p className={styles.notice}>Votre réponse à l’invitation d’essai vient d’arriver : elle est en haut de la liste.</p>
              : <p className={styles.notice}><Link href="/demo">Répondez à l’invitation d’essai</Link>, puis revenez : votre nom apparaîtra dans cette liste.</p>}
            <dl className={styles.stats}>
              <div><dt>Personnes invitées</dt><dd>{persons(guests)}</dd></div>
              <div className={styles.ok}><dt>Confirmées</dt><dd>{persons(confirmed)}</dd></div>
              <div className={styles.wait}><dt>En attente</dt><dd>{persons(guests.filter(g => g.status === 'pending'))}</dd></div>
              <div className={styles.no}><dt>Déclinées</dt><dd>{persons(guests.filter(g => g.status === 'declined'))}</dd></div>
            </dl>
            <div className={styles.tools}>
              <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Chercher un nom ou une table" aria-label="Chercher un nom ou une table" />
              <div className={styles.filters}>
                {FILTERS.map(([key, name]) => (
                  <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{name}</button>
                ))}
              </div>
            </div>
            <ul className={styles.list}>
              {shown.map(g => (
                <li key={g.id} className={g.id === 0 ? styles.mine : undefined}>
                  <div>
                    <strong>{g.name}</strong>
                    <span>{[g.id === 0 ? 'Vous' : g.side === 'HOMME' ? 'Côté marié' : 'Côté mariée', g.table ? `table ${g.table}` : 'sans table', OPENING[g.opening].toLowerCase()].join(', ')}</span>
                  </div>
                  <em className={styles[g.status]}>{STATUS[g.status]}</em>
                </li>
              ))}
              {!shown.length && <li>Aucun invité ne correspond.</li>}
            </ul>
          </>
        )}

        {tab === 'drinks' && <div className={styles.real}><DrinksReportClient event={EVENT} selections={selections} /></div>}
        {tab === 'book' && <div className={styles.real}><GuestbookReportClient event={EVENT} entries={entries} /></div>}

        {tab === 'day' && (
          <>
            <h2>À l’entrée de la salle</h2>
            <p className={styles.lead}>Le protocole scanne le QR code de l’invité. Ici, touchez un nom pour imiter le scan.</p>
            <div className={styles.gauge} role="img" aria-label={`${here} personnes arrivées sur ${persons(confirmed)}`}>
              <span style={{ width: `${(here / persons(confirmed)) * 100}%` }} />
            </div>
            <p className={styles.count}><strong>{here}</strong> personnes arrivées sur {persons(confirmed)} confirmées</p>
            <div className={styles.pass} role="status">
              {last
                ? <><strong>{last.name}</strong><span>Bienvenue ! {last.couple ? '2 personnes, ' : ''}table {last.table}</span></>
                : <span>En attente du premier invité…</span>}
            </div>
            <ul className={styles.list}>
              {confirmed.map(g => {
                const seen = arrived.find(a => a.id === g.id)
                return (
                  <li key={g.id}>
                    <div><strong>{g.name}</strong><span>Table {g.table}{g.couple ? ', 2 personnes' : ''}</span></div>
                    {seen
                      ? <em className={styles.confirmed}>Entrée à {seen.time}</em>
                      : <button type="button" className={styles.scan} onClick={() => checkIn(g)} aria-label={`Scanner ${g.name}`}>Scanner</button>}
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </main>

      <div className={styles.bar}>
        <Link href="/demo">L’invitation</Link>
        <Link href="/devis?service=invitations" className={styles.cta}>Je veux la même</Link>
      </div>
    </div>
  )
}
