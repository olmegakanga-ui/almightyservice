'use client'

import '@fontsource/pinyon-script/400.css'
import '@fontsource/bodoni-moda/600.css'
import { useEffect, useRef, useState } from 'react'
import { parseEventDate } from '@/lib/date-utils'
import type { SaveTheDateConfig } from '@/lib/save-the-date/config'
import { createFilm, FILM, type Film } from '@/lib/save-the-date/film'
import film from '@/components/save-the-date/SaveTheDate.module.css'
import styles from './FilmIntro.module.css'

interface Props {
  config:     SaveTheDateConfig
  guestName:  string
  eventDate:  string
  venueName:  string
  onComplete: () => void
}
type Stage = 'closed' | 'waiting' | 'playing' | 'ended' | 'leaving'

export default function FilmIntro({ config, guestName, eventDate, venueName, onComplete }: Props) {
  const [stage, setStage] = useState<Stage>('closed')
  const [paused, setPaused] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const main   = useRef<HTMLVideoElement>(null)
  const loop   = useRef<HTMLVideoElement>(null)
  const ready  = useRef<Promise<Film | null>>(null)
  const left   = useRef(false)
  const held   = useRef(false)
  const names  = `${config.name1} & ${config.name2}`

  useEffect(() => {
    let gone = false
    const { time } = parseEventDate(eventDate)
    const promise = createFilm(canvas.current!, main.current!, loop.current!, config, {
      guest: guestName, date: eventDate.slice(0, 10), time, venue: venueName || config.place,
    }).then(result => { if (gone) { result.destroy(); return null } return result })
      .catch(reason => { console.warn('Film indisponible :', reason); return null })
    ready.current = promise
    return () => { gone = true; promise.then(result => result?.destroy()) }
  }, [config, guestName, eventDate, venueName])

  // Le téléphone peut arrêter le film quand on change d'application.
  useEffect(() => {
    if (stage !== 'playing') return
    const back = () => { if (!document.hidden && !held.current) ready.current?.then(result => result?.resume()) }
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [stage])

  useEffect(() => {
    if (stage !== 'leaving') return
    const timer = setTimeout(onComplete, 700)
    return () => clearTimeout(timer)
  }, [stage, onComplete])

  // Film indisponible ou trop long à charger : l'invitation s'affiche directement.
  const leave = () => { left.current = true; setStage('leaving') }

  const open = async () => {
    setStage('waiting')
    const result = await ready.current
    if (left.current) return
    if (!result) { leave(); return }
    setStage('playing')
    result.play(() => { if (!left.current) setStage('ended') })
  }

  const toggle = async () => {
    held.current = !held.current
    setPaused(held.current)
    const result = await ready.current
    if (held.current) result?.pause()
    else result?.resume()
  }

  return (
    <div data-invite-intro className={`${styles.scene} ${stage === 'leaving' ? styles.leaving : ''}`}>
      <div className={film.film} style={{ backgroundImage: `url(${FILM}/debut.jpg)` }}>
        <video ref={main} className={film.source} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <video ref={loop} className={film.source} muted playsInline loop preload="auto" aria-hidden="true" tabIndex={-1} />
        <canvas ref={canvas} className={film.canvas} width={1080} height={1920} aria-hidden="true" />

        {(stage === 'closed' || stage === 'waiting') && (
          <div className={film.cover}>
            <p className={film.script}>{names}</p>
            {stage === 'closed'
              ? <button type="button" className={film.primary} onClick={open}>Ouvrir mon invitation</button>
              : <p className={film.loading} role="status">Chargement du film…</p>}
          </div>
        )}
        {stage === 'playing' && (
          <button type="button" className={film.touch} onClick={toggle} aria-label={paused ? 'Reprendre le film' : 'Mettre le film en pause'}>
            {paused && <span className={film.resume}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>Reprendre</span>}
          </button>
        )}
        {(stage === 'waiting' || stage === 'playing') && <button type="button" className={styles.skip} onClick={leave}>Passer</button>}
        {stage === 'ended' && (
          <div className={film.choice}><button type="button" className={film.primary} onClick={leave}>Voir mon invitation</button></div>
        )}
      </div>
    </div>
  )
}
