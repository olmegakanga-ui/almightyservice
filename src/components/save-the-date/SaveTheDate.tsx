'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { bothDates, formatDay, normalizePhone, type SaveTheDateConfig } from '@/lib/save-the-date/config'
import { createFilm, FILM, type Film } from '@/lib/save-the-date/film'
import styles from './SaveTheDate.module.css'

interface Props { token: string; config: SaveTheDateConfig; preview: boolean; /** Essai public : la réponse ne part nulle part, et une barre occupe le bas de l'écran. */ demo?: boolean }
type Stage = 'closed' | 'waiting' | 'playing' | 'choice' | 'form' | 'thanks'

const longDay = (date: string) => formatDay(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export default function SaveTheDate({ token, config, preview, demo = false }: Props) {
  const [stage, setStage] = useState<Stage>('closed')
  const [slow, setSlow]   = useState(false)
  const [plain, setPlain] = useState(false)
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [coming, setComing] = useState(true)

  const canvas = useRef<HTMLCanvasElement>(null)
  const main   = useRef<HTMLVideoElement>(null)
  const loop   = useRef<HTMLVideoElement>(null)
  const audio  = useRef<HTMLAudioElement>(null)
  const film   = useRef<Promise<Film | null>>(null)
  const opening = useRef(0)
  const quiet  = useRef(false)
  const held   = useRef(false)
  const { music } = config
  const opened = stage !== 'closed'

  useEffect(() => {
    let gone = false
    const ready = createFilm(canvas.current!, main.current!, loop.current!, config)
      .then(result => { if (gone) { result.destroy(); return null } return result })
      .catch(reason => { console.warn('Film indisponible :', reason); if (!gone) setPlain(true); return null })
    film.current = ready
    return () => { gone = true; ready.then(result => result?.destroy()) }
  }, [config])

  const startMusic = useCallback((rewind: boolean) => {
    const player = audio.current
    if (!player || quiet.current || held.current) return
    if (rewind) { try { player.currentTime = music.start } catch { /* pas encore chargé */ } }
    player.play().catch(() => {})
  }, [music.start])

  useEffect(() => {
    const player = audio.current
    if (player) player.volume = music.volume / 100
    const visibility = () => {
      if (document.hidden) player?.pause()
      else if (opened) {
        startMusic(false)
        // Certains téléphones arrêtent le film quand on quitte la page.
        if (stage === 'playing' && !held.current) film.current?.then(ready => ready?.resume())
      }
    }
    document.addEventListener('visibilitychange', visibility)
    return () => document.removeEventListener('visibilitychange', visibility)
  }, [opened, stage, startMusic, music.volume])

  const open = async () => {
    const id = ++opening.current
    held.current = false
    setPaused(false)
    setSlow(false)
    setStage('waiting')
    startMusic(true)
    const timer = setTimeout(() => { if (id === opening.current) setSlow(true) }, 3500)
    const ready = await film.current
    clearTimeout(timer)
    if (id !== opening.current) return
    if (!ready) { setPlain(true); setStage('choice'); return }
    setStage('playing')
    ready.play(() => { if (id === opening.current) setStage('choice') })
  }

  // Connexion lente : l'invité répond sans attendre le film.
  const skip = () => { opening.current++; setPlain(true); setStage('choice') }

  // Pause : le film et la musique s'arrêtent, puis reprennent au même endroit.
  const togglePause = async () => {
    const stop = !held.current
    held.current = stop
    setPaused(stop)
    if (stop) audio.current?.pause()
    else startMusic(false)
    const ready = await film.current
    if (held.current) ready?.pause()
    else ready?.resume()
  }

  const toggleSound = () => {
    quiet.current = !muted
    setMuted(!muted)
    if (quiet.current) audio.current?.pause()
    else if (opened) startMusic(false)
  }

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const phone = String(data.get('phone') ?? '')
    const days = data.getAll('days').map(Number)
    const problem = name.length < 3 ? ['name', 'Écrivez votre nom complet.']
      : coming && !normalizePhone(phone) ? ['phone', 'Vérifiez votre numéro de téléphone.']
      : !data.get('side') ? ['side', 'Dites-nous qui vous invite.']
      : coming && !data.get('wish') ? ['wish', 'Dites-nous si vous venez seul(e) ou en couple.']
      : coming && config.askDays && !days.length ? ['days', 'Choisissez au moins un jour.'] : null
    if (problem) {
      setError(problem[1])
      form.querySelector<HTMLInputElement>(`[name="${problem[0]}"]`)?.focus()
      return
    }
    setError('')
    if (demo) { setFirstName(name.split(/\s+/)[0]); setStage('thanks'); return }
    setSending(true)
    try {
      const response = await fetch('/api/save-the-date', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, attending: coming, name, phone, side: data.get('side'), wish: data.get('wish'), days, website: data.get('website') }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) { setError(result?.error ?? 'Votre réponse n’a pas pu être enregistrée. Réessayez.'); return }
      setFirstName(name.split(/\s+/)[0])
      setStage('thanks')
    } catch {
      setError('Connexion interrompue. Vérifiez votre réseau puis réessayez.')
    } finally {
      setSending(false)
    }
  }

  const answer = (yes: boolean) => { setComing(yes); setError(''); setStage('form') }

  const names = `${config.name1} & ${config.name2}`

  return (
    <main className={styles.page}>
      <div className={styles.film} style={{ backgroundImage: `url(${FILM}/debut.jpg)`, bottom: demo ? 'calc(60px + env(safe-area-inset-bottom, 0px))' : undefined }}>
        <h1 className={styles.hidden}>{names}, save the date : {bothDates(config)}{config.place && `, ${config.place}`}</h1>
        <video ref={main} className={styles.source} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <video ref={loop} className={styles.source} muted playsInline loop preload="auto" aria-hidden="true" tabIndex={-1} />
        {music.url && (
          <audio ref={audio} src={music.url} preload="auto" onEnded={() => startMusic(true)} />
        )}
        <canvas ref={canvas} className={styles.canvas} width={1080} height={1920} hidden={plain && opened} aria-hidden="true" />

        {stage === 'playing' && (
          <button type="button" className={styles.touch} onClick={togglePause} aria-label={paused ? 'Reprendre le film' : 'Mettre le film en pause'}>
            {paused && <span className={styles.resume}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>Reprendre</span>}
          </button>
        )}

        {plain && opened && (
          <div className={styles.plain}>
            {config.photos.frame.url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={config.photos.frame.url} alt={`Photo de ${names}`} />
            )}
            <p className={styles.script}>{names}</p>
            {config.events.map((item, i) => (
              <p key={i}><b>{longDay(item.date)}</b><br />{item.title}</p>
            ))}
            {config.place && <p><b>{config.place}</b></p>}
            {config.theme.title && <p>Thème de la soirée : <b>{config.theme.title}</b>{config.theme.colors && <><br />Couleurs : <b>{config.theme.colors}</b></>}</p>}
          </div>
        )}

        {(stage === 'closed' || stage === 'waiting') && (
          <div className={styles.cover}>
            <p className={styles.script}>{names}</p>
            {stage === 'closed'
              ? <button type="button" className={styles.primary} onClick={open}>Ouvrir</button>
              : <p className={styles.loading} role="status">Chargement du film…</p>}
            {stage === 'waiting' && slow && (
              <button type="button" className={styles.text} onClick={skip}>{config.askReply ? 'Répondre sans attendre le film' : 'Voir les dates sans attendre le film'}</button>
            )}
          </div>
        )}

        <div className={styles.tools}>
          {stage === 'playing' && (
            <button type="button" onClick={togglePause} aria-label={paused ? 'Reprendre' : 'Pause'}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paused ? 'M8 5l11 7-11 7z' : 'M9 5v14M15 5v14'} /></svg>
            </button>
          )}
          {music.url && (
            <button type="button" onClick={toggleSound} aria-pressed={muted} aria-label="Couper la musique">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path d={muted ? 'M17 9l5 6M22 9l-5 6' : 'M17 9q3 3 0 6'} /></svg>
            </button>
          )}
          {opened && !plain && stage !== 'waiting' && (
            <button type="button" onClick={open} aria-label="Revoir le film">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4" /></svg>
            </button>
          )}
        </div>

        {preview && <p className={styles.preview}>Aperçu : page pas encore ouverte aux invités</p>}

        {stage === 'choice' && config.askReply && (
          <div className={styles.choice}>
            <button type="button" className={styles.primary} onClick={() => answer(true)}>Oui, je serai là</button>
            <button type="button" className={styles.text} onClick={() => answer(false)}>Je ne pourrai pas venir</button>
          </div>
        )}

        {stage === 'form' && (
          <form className={styles.sheet} onSubmit={submit} noValidate>
            <h2>{coming ? 'Votre présence' : 'Vous nous manquerez'}</h2>
            {!coming && <p>Laissez votre nom pour prévenir les mariés.</p>}
            <label htmlFor="std-name">Nom complet</label>
            <input id="std-name" name="name" type="text" autoComplete="name" maxLength={80} />
            {coming && (
              <>
                <label htmlFor="std-phone">Téléphone (WhatsApp)</label>
                <input id="std-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} placeholder="08… ou +33…" />
              </>
            )}
            <fieldset>
              <legend>Vous êtes {coming ? 'invité(e) ' : ''}du côté</legend>
              <div className={styles.pair}>
                <label><input type="radio" name="side" value="HOMME" /><span>Du marié</span></label>
                <label><input type="radio" name="side" value="FEMME" /><span>De la mariée</span></label>
              </div>
            </fieldset>
            {coming && (
              <fieldset>
                <legend>Vous venez</legend>
                <div className={styles.pair}>
                  <label><input type="radio" name="wish" value="solo" /><span>Solo</span></label>
                  <label><input type="radio" name="wish" value="couple" /><span>En couple</span></label>
                </div>
              </fieldset>
            )}
            {coming && config.askDays && (
              <fieldset>
                <legend>Vous serez là le</legend>
                <div className={styles.pair}>
                  {config.events.map((item, i) => (
                    <label key={i}><input type="checkbox" name="days" value={i + 1} /><span>{formatDay(item.date, { day: 'numeric', month: 'long' })}</span></label>
                  ))}
                </div>
              </fieldset>
            )}
            <div className={styles.trap} aria-hidden="true">
              <label>Ne pas remplir<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
            </div>
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button className={styles.send} disabled={sending}>{sending ? 'Envoi…' : 'Envoyer ma réponse'}</button>
            <button type="button" className={styles.back} onClick={() => setStage('choice')}>Retour</button>
            <p className={styles.note}>{demo ? 'Ceci est un essai : rien n’est envoyé ni enregistré.' : coming ? 'Les mariés confirmeront le nombre de places. Vos coordonnées servent uniquement à préparer votre invitation.' : 'Votre réponse est transmise uniquement aux mariés.'} <a href="/privacy">Confidentialité</a></p>
          </form>
        )}

        {stage === 'thanks' && (
          <div className={styles.sheet} role="status">
            <h2>Merci {firstName} !</h2>
            <p>{demo
              ? 'Les mariés verraient votre réponse tout de suite. Quelques mois plus tard, vous recevriez votre invitation : touchez « L’invitation » en bas pour l’ouvrir.'
              : coming
              ? 'Votre réponse est bien arrivée. Les mariés vous enverront votre invitation plus tard, sur WhatsApp.'
              : 'Les mariés sont prévenus. Vous leur manquerez ce jour-là.'}</p>
            <button type="button" className={styles.back} onClick={() => setStage('choice')}>
              {coming ? 'Répondre pour une autre personne' : 'Changer ma réponse'}
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
