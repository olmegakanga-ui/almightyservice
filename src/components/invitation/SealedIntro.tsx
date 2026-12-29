'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { mixColor } from '@/lib/color'
import { createEnvelope, type EnvelopeFilm } from '@/lib/envelope-film'
import Butterfly from './Butterfly'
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
type Stage = 'closed' | 'waiting' | 'open' | 'leaving'

/** Temps de lecture de la carte avant de passer à l'invitation, ouverture comprise. */
const DURATION = 11500

export default function SealedIntro({ groomName, brideName, guestName, themeColor, envelopeMessage, showCouple, showBranding, onComplete }: Props) {
  const [stage, setStage] = useState<Stage>('closed')
  const [plain, setPlain] = useState(false) // sans film : fondu vers la carte
  const canvas = useRef<HTMLCanvasElement>(null)
  const video  = useRef<HTMLVideoElement>(null)
  const film   = useRef<Promise<EnvelopeFilm | null>>(null)
  const openedAt = useRef(0)

  useEffect(() => {
    let gone = false
    const ready = createEnvelope(canvas.current!, video.current!, themeColor)
      .then(result => { if (gone) { result.destroy(); return null } return result })
      .catch(reason => { console.warn('Enveloppe animée indisponible :', reason); return null })
    film.current = ready
    return () => { gone = true; ready.then(result => result?.destroy()) }
  }, [themeColor])

  useEffect(() => {
    if (stage !== 'open' && stage !== 'leaving') return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(stage === 'open' ? () => setStage('leaving') : onComplete, stage === 'leaving' ? 800 : plain || still ? 6000 : DURATION)
    return () => window.clearTimeout(timer)
  }, [stage, plain, onComplete])

  const open = async () => {
    setStage('waiting')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const late = new Promise<false>(done => setTimeout(() => done(false), 7000))
    const started = !still && await Promise.race([
      film.current!.then(result => (result ? result.play().then(() => true) : false)).catch(() => false), late,
    ])
    if (!started) setPlain(true)
    openedAt.current = Date.now()
    setStage('open')
  }

  // Une fois la carte lisible, toucher l'écran mène directement à l'invitation.
  const skip = () => { if (stage === 'open' && Date.now() - openedAt.current > (plain ? 1500 : 5500)) setStage('leaving') }

  const vars = {
    '--paper':     mixColor(themeColor, 88, '#120a0a'),
    '--paper-low': mixColor(themeColor, 60, '#120a0a'),
    '--ink':       mixColor(themeColor, 34, '#2a1c19'),
    '--line':      mixColor(themeColor, 45, '#a8834a'),
    '--wing':      mixColor(themeColor, 26, '#ffe9dc'),
    '--wing-deep': mixColor(themeColor, 58, '#f3c9b4'),
  } as CSSProperties

  return (
    <div data-invite-intro className={`${styles.scene} ${styles[stage]} ${plain ? styles.plain : ''}`} style={vars} onClick={skip}>
      <video ref={video} className={styles.source} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
      <canvas ref={canvas} className={styles.canvas} width={864} height={1536} aria-hidden="true" />

      {(stage === 'open' || stage === 'leaving') && (
        <>
          <span className={styles.flight}><Butterfly shadow /></span>
          <span className={styles.flight}><Butterfly /></span>
          <div className={styles.letter} role="status">
            <small>Invitation</small>
            {showCouple && <b>{groomName}<br /><i>&amp;</i><br />{brideName}</b>}
            <em>{envelopeMessage?.trim() || 'vous prient de leur faire l’honneur'}</em>
            <span className={styles.rule} />
            <strong>{guestName}</strong>
            {showBranding && <p>AlmightyService</p>}
          </div>
        </>
      )}

      <button type="button" className={styles.seal} onClick={open} disabled={stage !== 'closed'} aria-label={`Ouvrir l’invitation de ${guestName}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {[0, 1].map(i => <img key={i} src="/images/gold-ring-wax-seal.webp" alt="" draggable={false} />)}
      </button>
      {(stage === 'closed' || stage === 'waiting') && <p className={styles.hint}>{stage === 'waiting' ? 'Un instant…' : 'Touchez le sceau pour ouvrir'}</p>}
    </div>
  )
}
