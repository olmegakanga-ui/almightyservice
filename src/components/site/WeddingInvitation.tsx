'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { olmegaGraceEvent, visitorGuest } from '@/lib/realisations'
import styles from './DemoInvitation.module.css'

const InvitationWrapper = dynamic(() => import('@/components/invitation/InvitationWrapper'), { ssr: false })

export default function WeddingInvitation() {
  return (
    <>
      <InvitationWrapper event={olmegaGraceEvent} guest={visitorGuest} />
      <div className={styles.space} />
      <div className={styles.bar}>
        <Link href="/realisations" className={styles.quiet}>Quitter</Link>
        <Link href="/devis?service=invitations">Je veux la mienne</Link>
      </div>
    </>
  )
}
