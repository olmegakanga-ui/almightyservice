'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Loader, Save } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { drawCrop, loadImage, RATIOS, readConfig, type Photo, type SaveTheDateConfig } from '@/lib/save-the-date/config'
import ImageUpload from './ImageUpload'
import SaveTheDateLink from './SaveTheDateLink'
import styles from './SaveTheDate.module.css'

/* eslint-disable @typescript-eslint/no-explicit-any */

interface Props { eventId: string; groom: string; bride: string; date: string }
type PhotoKey = keyof SaveTheDateConfig['photos']

const PHOTOS: [PhotoKey, string][] = [['frame', 'Photo du cadre doré (dernier plan)'], ['print1', 'Premier tirage'], ['print2', 'Deuxième tirage']]

function CropEditor({ kind, photo, change }: { kind: PhotoKey; photo: Photo; change: (next: Partial<Photo>) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [image, setImage] = useState<{ url: string; node: HTMLImageElement | null }>({ url: '', node: null })
  const ratio = RATIOS[kind]

  useEffect(() => {
    let gone = false
    loadImage(photo.url).then(node => { if (!gone) setImage({ url: photo.url, node }) }, () => { if (!gone) setImage({ url: photo.url, node: null }) })
    return () => { gone = true }
  }, [photo.url])
  const { zoom, x, y } = photo
  useEffect(() => { if (image.node && canvas.current) drawCrop(image.node, canvas.current, ratio, { zoom, x, y }) }, [image, ratio, zoom, x, y])

  const slider = (label: string, key: 'zoom' | 'x' | 'y', min: number, max: number) => (
    <label className={styles.field}>{label}
      <input type="range" min={min} max={max} value={photo[key]} onChange={e => change({ [key]: Number(e.target.value) })} />
    </label>
  )
  return (
    <div className={styles.crop}>
      <canvas ref={canvas} width={240} height={Math.round(240 / ratio)} className={kind === 'frame' ? styles.arch : undefined} aria-label="Aperçu du cadrage" />
      <div>
        {slider('Zoom', 'zoom', 100, 300)}
        {slider('Gauche – droite', 'x', 0, 100)}
        {slider('Haut – bas', 'y', 0, 100)}
        {image.url === photo.url && !image.node && <p className={styles.error}>Cette photo ne peut pas être lue. Choisissez-en une autre.</p>}
      </div>
    </div>
  )
}

export default function SaveTheDateSettings({ eventId, groom, bride, date }: Props) {
  const [config, setConfig] = useState<SaveTheDateConfig | null>(null)
  const [token, setToken]   = useState('')
  const [enabled, setEnabled] = useState(false)
  const [live, setLive]     = useState(false)
  const [state, setState]   = useState<'idle' | 'saving' | 'saved'>('idle')
  const [error, setError]   = useState('')
  const [uploading, setUploading] = useState(false)
  const player = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    let gone = false
    ;(createClient() as any).from('save_the_dates').select('token, enabled, config').eq('event_id', eventId).maybeSingle()
      .then(({ data, error: failure }: any) => {
        if (gone) return
        if (failure) { setError('Impossible de charger les réglages. Actualisez la page.'); return }
        setConfig(readConfig(data?.config, { groom, bride, date }))
        if (data) { setToken(data.token); setEnabled(data.enabled); setLive(data.enabled) }
      })
    return () => { gone = true }
  }, [eventId, groom, bride, date])

  if (!config) return error ? <p className={styles.error} role="alert">{error}</p> : <p className={styles.help}>Chargement…</p>

  const set = (part: Partial<SaveTheDateConfig>) => { setConfig(c => c && { ...c, ...part }); setState('idle') }
  const setEvent = (i: 0 | 1, part: Partial<SaveTheDateConfig['events'][0]>) => {
    const events: SaveTheDateConfig['events'] = [{ ...config.events[0] }, { ...config.events[1] }]
    Object.assign(events[i], part)
    set({ events })
  }
  const setPhoto = (key: PhotoKey, part: Partial<Photo>) => {
    setConfig(c => c && { ...c, photos: { ...c.photos, [key]: { ...c.photos[key], ...part } } })
    setState('idle')
  }
  const setMusic = (part: Partial<SaveTheDateConfig['music']>) => {
    setConfig(c => c && { ...c, music: { ...c.music, ...part } })
    setState('idle')
  }

  const uploadSong = async (file: File) => {
    setError('')
    if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|aac)$/i.test(file.name)) { setError('Choisissez un fichier audio, MP3 de préférence.'); return }
    if (file.size > 15 * 1024 * 1024) { setError('Cette chanson dépasse 15 Mo. Choisissez un fichier plus léger.'); return }
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
    if (!cloud || !preset) { setError('L’envoi de fichiers n’est pas configuré.'); return }
    setUploading(true)
    try {
      const body = new FormData()
      body.append('file', file)
      body.append('upload_preset', preset)
      body.append('folder', 'almightyservice/events')
      // Cloudinary range les sons avec les vidéos.
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/video/upload`, { method: 'POST', body })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error?.message)
      setMusic({ url: data.secure_url })
    } catch (reason) {
      setError(`La chanson n’a pas été envoyée. ${reason instanceof Error && reason.message ? reason.message : 'Vérifiez votre connexion.'}`)
    } finally { setUploading(false) }
  }

  const listen = () => {
    if (!player.current) return
    player.current.volume = config.music.volume / 100
    player.current.currentTime = config.music.start
    player.current.play().catch(() => setError('Cette chanson ne peut pas être lue.'))
  }

  const save = async () => {
    if (!config.name1.trim() || !config.name2.trim()) { setError('Écrivez les deux prénoms.'); return }
    if (config.events.some(item => !item.date || !item.title.trim())) { setError('Chaque date doit avoir un jour et un titre.'); return }
    if (enabled && !config.photos.frame.url) { setError('Ajoutez la photo du cadre doré avant d’ouvrir la page.'); return }
    setState('saving'); setError('')
    const slug = `${config.name1} ${config.name2}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)
    const random = Array.from(crypto.getRandomValues(new Uint8Array(4)), n => 'abcdefghjkmnpqrstuvwxyz23456789'[n % 31]).join('')
    // Le lien ne change plus une fois créé, même si les prénoms sont corrigés.
    const nextToken = token || `${slug || 'mariage'}-${random}`
    const clean = readConfig(config, { groom, bride, date })
    const { data, error: failure } = await (createClient() as any).from('save_the_dates')
      .upsert({ event_id: eventId, token: nextToken, enabled, config: clean, updated_at: new Date().toISOString() })
      .select('token').maybeSingle()
    if (failure || !data) { setState('idle'); setError('Les réglages n’ont pas été enregistrés. Réessayez.'); return }
    setConfig(clean); setToken(nextToken); setLive(enabled); setState('saved')
  }

  return (
    <div className={styles.settings}>
      {token && <SaveTheDateLink token={token} enabled={live} names={`${config.name1} & ${config.name2}`} reply={config.askReply} />}

      <label className={styles.check}>
        <input type="checkbox" checked={enabled} onChange={e => { setEnabled(e.target.checked); setState('idle') }} />
        <span><b>Page ouverte aux invités</b>Décochée, seuls vous et les mariés connectés pouvez la voir.</span>
      </label>

      <h2>Textes du film</h2>
      <div className={styles.duo}>
        <label className={styles.field}>Premier prénom<input type="text" maxLength={24} value={config.name1} onChange={e => set({ name1: e.target.value })} /></label>
        <label className={styles.field}>Deuxième prénom<input type="text" maxLength={24} value={config.name2} onChange={e => set({ name2: e.target.value })} /></label>
        {([0, 1] as const).map(i => [
          <label key={`d${i}`} className={styles.field}>{i ? 'Deuxième date' : 'Première date'}<input type="date" value={config.events[i].date} onChange={e => setEvent(i, { date: e.target.value })} /></label>,
          <label key={`t${i}`} className={styles.field}>{i ? 'Titre de la deuxième date' : 'Titre de la première date'}<input type="text" maxLength={70} value={config.events[i].title} onChange={e => setEvent(i, { title: e.target.value })} /></label>,
        ])}
      </div>
      <label className={styles.field}>Ville ou lieu<input type="text" maxLength={30} value={config.place} placeholder="Kinshasa" onChange={e => set({ place: e.target.value })} /></label>

      <h2>Thème de la soirée</h2>
      <div className={styles.duo}>
        <label className={styles.field}>Thème<input type="text" maxLength={40} value={config.theme.title} placeholder="Chic et sophistiquée" onChange={e => set({ theme: { ...config.theme, title: e.target.value } })} /></label>
        <label className={styles.field}>Couleurs<input type="text" maxLength={40} value={config.theme.colors} placeholder="Wine Burgundy & Black" onChange={e => set({ theme: { ...config.theme, colors: e.target.value } })} /></label>
      </div>
      <p className={styles.help}>Laissez le thème vide pour retirer cette scène du film.</p>

      <h2>Photos</h2>
      {PHOTOS.map(([key, label]) => (
        <div key={key} className={styles.photo}>
          <ImageUpload label={label} currentUrl={config.photos[key].url} aspectRatio="4/3" onUpload={url => setPhoto(key, { url, zoom: 100, x: 50, y: 30 })} />
          {config.photos[key].url && <CropEditor kind={key} photo={config.photos[key]} change={part => setPhoto(key, part)} />}
        </div>
      ))}

      <h2>Musique de fond</h2>
      <label className={styles.field}>Choisir une chanson (MP3)
        <input type="file" accept="audio/*,.mp3,.m4a" disabled={uploading} onChange={e => { const file = e.target.files?.[0]; if (file) uploadSong(file) }} />
      </label>
      {uploading && <p className={styles.help} role="status">Envoi de la chanson…</p>}
      <label className={styles.field}>ou coller son adresse<input type="url" value={config.music.url} placeholder="https://…" onChange={e => setMusic({ url: e.target.value })} /></label>
      <div className={styles.duo}>
        <label className={styles.field}>Commencer à (secondes)<input type="number" min={0} max={900} value={config.music.start} onChange={e => setMusic({ start: Math.max(0, Number(e.target.value) || 0) })} /></label>
        <label className={styles.field}>Volume : {config.music.volume} %<input type="range" min={0} max={100} step={5} value={config.music.volume} onChange={e => setMusic({ volume: Number(e.target.value) })} /></label>
      </div>
      {config.music.url && (
        <div className={styles.row}>
          <audio ref={player} src={config.music.url} preload="metadata" />
          <button type="button" className={styles.button} onClick={listen}>Écouter le passage</button>
          <button type="button" className={styles.button} onClick={() => player.current?.pause()}>Arrêter</button>
          <button type="button" className={styles.button} onClick={() => setMusic({ url: '' })}>Retirer</button>
        </div>
      )}

      <h2>Réponses des invités (RSVP)</h2>
      <label className={styles.check}>
        <input type="checkbox" checked={config.askReply} onChange={e => set({ askReply: e.target.checked })} />
        <span><b>Activer le RSVP</b>Décoché, l’invité voit le film et les dates, sans bouton pour répondre. Les réponses déjà reçues sont gardées.</span>
      </label>
      {config.askReply && (
        <label className={styles.check}>
          <input type="checkbox" checked={config.askDays} onChange={e => set({ askDays: e.target.checked })} />
          <span><b>Demander le jour de présence</b>L’invité coche la première date, la deuxième ou les deux.</span>
        </label>
      )}

      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.saveBar}>
        <button type="button" className={styles.gold} onClick={save} disabled={state === 'saving' || uploading}>
          {state === 'saving' ? <><Loader size={16} className={styles.spin} /> Enregistrement…</> : state === 'saved' ? <><Check size={16} /> Enregistré</> : <><Save size={16} /> Enregistrer le save the date</>}
        </button>
      </div>
    </div>
  )
}
