'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { DEMO_STYLES, demoInvitation, type DemoStyle } from '@/lib/demo-invitation'
import { startDemoReply } from '@/lib/demo-replies'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import page from '@/app/home.module.css'
import form from './form.module.css'
import styles from './DemoInvitation.module.css'

// L'invitation complète ne se charge que si le visiteur l'ouvre.
const InvitationWrapper = dynamic(() => import('@/components/invitation/InvitationWrapper'), { ssr: false })

export default function DemoInvitation() {
  const [name, setName]   = useState('')
  const [style, setStyle] = useState<DemoStyle>('sealed')
  const [open, setOpen]   = useState(false)
  const guestName = name.replace(/\s+/g, ' ').trim() || 'Votre nom'

  const demo = useMemo(
    () => (open ? demoInvitation(guestName, style) : null),
    [open, guestName, style],
  )

  if (demo) {
    return (
      <>
        <InvitationWrapper event={demo.event} guest={demo.guest} />
        <div className={styles.space} />
        <div className={styles.bar}>
          <button type="button" onClick={() => { setOpen(false); window.scrollTo(0, 0) }}>Quitter</button>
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
        <Image src="/images/services/telephone.webp" alt="" width={800} height={680} sizes="(max-width: 900px) 80vw, 520px" loading="eager" className={styles.phone} />
        <form className={styles.start} onSubmit={e => { e.preventDefault(); startDemoReply(guestName); window.scrollTo(0, 0); setOpen(true) }}>
          <h1>Recevez une invitation à votre nom</h1>
          <p>Vous êtes invité au mariage de Sarah et Nathan, un couple imaginaire. Répondez, choisissez vos boissons, laissez un mot. Tout reste dans votre téléphone, et vous verrez ensuite votre réponse arriver chez les mariés.</p>
          <label className={form.field}>Votre nom
            <input value={name} onChange={e => setName(e.target.value)} maxLength={40} autoComplete="name" placeholder="Prénom et nom" />
          </label>
          <fieldset className={form.choices}>
            <legend>L’ouverture</legend>
            {DEMO_STYLES.map(s => (
              <label key={s.id} className={style === s.id ? form.chosen : undefined}>
                <input type="radio" name="style" value={s.id} checked={style === s.id} onChange={() => setStyle(s.id)} />
                {s.name}
              </label>
            ))}
          </fieldset>
          <button type="submit" className={form.submit}>Ouvrir mon invitation</button>
        </form>
      </main>
      <SiteFooter />
    </div>
  )
}
