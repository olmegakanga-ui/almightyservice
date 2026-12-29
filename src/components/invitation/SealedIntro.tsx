'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { mixColor } from '@/lib/color'
import Petals from './Petals'
import styles from './SealedIntro.module.css'

interface Props {
  groomName:       string
  brideName:       string
  guestName:       string
  themeColor:      string
  envelopeMessage: string | null
  showCouple:      boolean
  showBranding:    boolean
  onComplete:      () => void
}

/** Durée totale, de la rupture du sceau à la disparition de la scène. */
const DURATION = 6200

export default function SealedIntro({ groomName, brideName, guestName, themeColor, envelopeMessage, showCouple, showBranding, onComplete }: Props) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(onComplete, still ? 2600 : DURATION)
    return () => window.clearTimeout(timer)
  }, [open, onComplete])

  const vars = {
    '--scene':  mixColor(themeColor, 34, '#0c0908'),
    '--edge':   mixColor(themeColor, 9,  '#060404'),
    '--paper':  mixColor(themeColor, 13, '#fffaf2'),
    '--fold':   mixColor(themeColor, 24, '#f3e9dc'),
    '--deep':   mixColor(themeColor, 34, '#d9c9b8'),
    '--lining': mixColor(themeColor, 74, '#241a18'),
    '--ink':    mixColor(themeColor, 30, '#2a1f1d'),
    '--line':   mixColor(themeColor, 60, '#a8834a'),
  } as CSSProperties

  return (
    <div data-invite-intro className={`${styles.scene} ${open ? styles.open : ''}`} style={vars}>
      {showBranding && <p className={styles.brand}>AlmightyService</p>}
      {open && <Petals count={26} delay={0.8} behind />}
      <button type="button" className={styles.envelope} onClick={() => setOpen(true)} disabled={open} aria-label={`Ouvrir l’invitation de ${guestName}`}>
        <span className={`${styles.part} ${styles.back}`}><i /></span>
        <span className={styles.card}>
          <span className={styles.frame}>
            <small>Invitation</small>
            {showCouple && <b>{groomName} &amp; {brideName}</b>}
            <em>{envelopeMessage?.trim() || 'vous prient de leur faire l’honneur'}</em>
            <i />
            <strong>{guestName}</strong>
          </span>
        </span>
        <span className={`${styles.part} ${styles.front}`}>
          <svg viewBox="0 0 100 110" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0 L52 58 L0 110Z" className={styles.side} /><path d="M100 0 L48 58 L100 110Z" className={styles.side} />
            <path d="M0 110 L46 55 Q50 51 54 55 L100 110Z" className={styles.bottom} />
          </svg>
        </span>
        <span className={`${styles.part} ${styles.flap}`}>
          <span className={styles.hinge}>
            <svg viewBox="0 0 100 66" preserveAspectRatio="none" className={styles.outside} aria-hidden="true"><path d="M0 0 H100 L55 61 Q50 67 45 61Z" /></svg>
            <svg viewBox="0 0 100 66" preserveAspectRatio="none" className={styles.inside} aria-hidden="true"><path d="M0 66 H100 L55 5 Q50 -1 45 5Z" /></svg>
          </span>
        </span>
        <span className={styles.seal}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {[0, 1].map(i => <img key={i} src="/images/gold-ring-wax-seal.webp" alt="" draggable={false} />)}
        </span>
      </button>
      <p className={styles.hint}>Touchez le sceau pour ouvrir</p>
    </div>
  )
}
