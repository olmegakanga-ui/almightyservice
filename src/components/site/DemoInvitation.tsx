'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { demoInvitation, demoSaveTheDate } from '@/lib/demo-invitation'
import { startDemoReply } from '@/lib/demo-replies'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import page from '@/app/home.module.css'
import form from './form.module.css'
import styles from './DemoInvitation.module.css'

// Le film et l'invitation ne se chargent que si le visiteur les ouvre.
const InvitationWrapper = dynamic(() => import('@/components/invitation/InvitationWrapper'), { ssr: false })
const SaveTheDate = dynamic(() => import('@/components/save-the-date/SaveTheDate'), { ssr: false })

type View = 'start' | 'film' | 'invitation'

export default function DemoInvitation() {
  const [name, setName] = useState('')
  const [view, setView] = useState<View>('start')
  const guestName = name.replace(/\s+/g, ' ').trim() || 'Votre nom'

  const film = useMemo(() => (view === 'film' ? demoSaveTheDate() : null), [view])
  const demo = useMemo(() => (view === 'invitation' ? demoInvitation(guestName) : null), [view, guestName])

  const go = (next: View) => {
    if (next === 'invitation') startDemoReply(guestName)
    window.scrollTo(0, 0)
    setView(next)
  }

  if (film) {
    return (
      <>
        <SaveTheDate token="demo" config={film} preview={false} demo />
        <div className={styles.bar}>
          <button type="button" onClick={() => go('start')}>Quitter</button>
          <button type="button" onClick={() => go('invitation')}>L’invitation</button>
          <Link href="/devis?service=invitations">Je veux le mien</Link>
        </div>
      </>
    )
  }

  if (demo) {
    return (
      <>
        <InvitationWrapper event={demo.event} guest={demo.guest} />
        <div className={styles.space} />
        <div className={styles.bar}>
          <button type="button" onClick={() => go('start')}>Quitter</button>
          <Link href="/demo/tableau-de-bord" className={styles.quiet}>Côté mariés</Link>
          <Link href="/devis?service=invitations">Je veux la mienne</Link>
        </div>
      </>
    )
  }

  return (
    <div className={page.page}>
      <SiteHeader />
      <main className={styles.layout}>
        <div className={styles.start}>
          <h1>Vivez ce que vivront vos invités</h1>
          <p>Sarah et Nathan, un couple imaginaire, vous invitent à leur mariage. Répondez-leur : rien n’est envoyé, tout reste dans votre téléphone.</p>
        </div>

        <ol className={styles.acts}>
          <li>
            <button type="button" className={styles.poster} onClick={() => go('film')} aria-label="Regarder le save the date">
              <Image src="/images/demo/affiche-film.webp" alt="" width={540} height={960} sizes="(max-width: 700px) 40vw, 260px" loading="eager" />
              <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" /></svg></span>
            </button>
            <div>
              <h2>Le save the date</h2>
              <p>D’abord, un film annonce les dates. L’invité dit s’il sera là.</p>
              <button type="button" className={form.submit} onClick={() => go('film')}>Regarder le film</button>
            </div>
          </li>
          <li>
            <button type="button" className={styles.poster} onClick={() => go('invitation')} aria-label="Ouvrir l’invitation">
              <Image src="/images/demo/affiche-invitation.webp" alt="" width={540} height={960} sizes="(max-width: 700px) 40vw, 260px" loading="eager" />
            </button>
            <form onSubmit={e => { e.preventDefault(); go('invitation') }}>
              <h2>L’invitation</h2>
              <p>Plus tard, il reçoit la sienne : un sceau, un papillon et son nom.</p>
              <label className={form.field}>Votre nom
                <input value={name} onChange={e => setName(e.target.value)} maxLength={40} autoComplete="name" placeholder="Prénom et nom" />
              </label>
              <button type="submit" className={form.submit}>Ouvrir l’enveloppe</button>
            </form>
          </li>
        </ol>

        <p className={styles.after}>Côté mariés, chaque réponse arrive dans un tableau de bord. <Link href="/demo/tableau-de-bord">Voir le tableau de bord</Link></p>
      </main>
      <SiteFooter />
    </div>
  )
}
