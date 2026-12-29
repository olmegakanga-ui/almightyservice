export interface Photo { url: string; zoom: number; x: number; y: number }
export interface SaveTheDateConfig {
  name1: string
  name2: string
  place: string
  events: [{ date: string; title: string }, { date: string; title: string }]
  photos: { frame: Photo; print1: Photo; print2: Photo }
  music: { url: string; start: number; volume: number }
  theme: { title: string; colors: string }
  /** L'invité peut répondre (RSVP) ; sinon la page montre seulement le film et les dates. */
  askReply: boolean
  askDays: boolean
}

type Raw = Record<string, unknown>
const obj  = (v: unknown): Raw => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : {})
const text = (v: unknown, max: number, fallback = '') => (typeof v === 'string' ? v.trim().slice(0, max) : '') || fallback
const num  = (v: unknown, min: number, max: number, fallback: number) => {
  const n = v === null || v === '' ? NaN : Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}
const link = (v: unknown) => (typeof v === 'string' && /^https:\/\/\S{4,600}$/.test(v.trim()) ? v.trim() : '')
const day  = (v: unknown, fallback: string) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return fallback
  return Number.isNaN(Date.parse(`${v}T00:00:00Z`)) ? fallback : v
}
const photo = (v: unknown): Photo => {
  const p = obj(v)
  return { url: link(p.url), zoom: num(p.zoom, 100, 300, 100), x: num(p.x, 0, 100, 50), y: num(p.y, 0, 100, 30) }
}

interface Defaults { groom: string; bride: string; date: string }

/** Relit les réglages enregistrés : tout champ absent ou invalide prend sa valeur par défaut. */
export function readConfig(raw: unknown, base: Defaults): SaveTheDateConfig {
  const c = obj(raw)
  const events = Array.isArray(c.events) ? c.events.map(obj) : []
  const photos = obj(c.photos)
  const music  = obj(c.music)
  const theme  = obj(c.theme)
  return {
    name1: text(c.name1, 24, base.groom),
    name2: text(c.name2, 24, base.bride),
    place: text(c.place, 30),
    events: [
      { date: day(events[0]?.date, base.date), title: text(events[0]?.title, 70, 'Mariage coutumier') },
      { date: day(events[1]?.date, base.date), title: text(events[1]?.title, 70, 'Mariage civil') },
    ],
    photos: { frame: photo(photos.frame), print1: photo(photos.print1), print2: photo(photos.print2) },
    music: { url: link(music.url), start: num(music.start, 0, 900, 0), volume: num(music.volume, 0, 100, 80) },
    theme: { title: text(theme.title, 40), colors: text(theme.colors, 40) },
    askReply: c.askReply !== false,
    askDays: c.askDays === true,
  }
}

// Les dates sont de simples jours : pas de fuseau horaire.
export const formatDay = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('fr-FR', { ...options, timeZone: 'UTC' })

export const bothDates = ({ events: [a, b] }: SaveTheDateConfig) => {
  const full = formatDay(b.date, { day: 'numeric', month: 'long', year: 'numeric' })
  if (a.date === b.date) return full
  if (a.date.slice(0, 7) === b.date.slice(0, 7)) return `${Number(a.date.slice(8))} & ${full}`
  const sameYear = a.date.slice(0, 4) === b.date.slice(0, 4)
  return `${formatDay(a.date, { day: 'numeric', month: 'long', ...(sameYear ? {} : { year: 'numeric' }) })} & ${full}`
}

/** Numéro au format international ; un numéro local est supposé congolais (+243). */
export function normalizePhone(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 40) return null
  let digits = value.replace(/\D/g, '')
  const international = /^\s*(\+|00)/.test(value)
  if (value.trim().startsWith('00')) digits = digits.slice(2)
  if (!international) {
    if (/^0\d{9}$/.test(digits)) digits = `243${digits.slice(1)}`
    else if (/^[89]\d{8}$/.test(digits)) digits = `243${digits}`
  }
  if (/^2430\d{9}$/.test(digits)) digits = `243${digits.slice(4)}`
  if (digits.startsWith('243') && digits.length !== 12) return null
  return /^[1-9]\d{8,14}$/.test(digits) ? `+${digits}` : null
}

export const RATIOS = { frame: 1.6 / 2.3, print1: 0.75, print2: 0.75 } as const

/** Recadre une photo au format de son support (zoom en %, position en % de la marge). */
export function drawCrop(image: HTMLImageElement, canvas: HTMLCanvasElement, ratio: number, { zoom, x, y }: Omit<Photo, 'url'>) {
  const w = image.naturalWidth, h = image.naturalHeight
  const cw = Math.min(w, h * ratio) / (zoom / 100), ch = cw / ratio
  const context = canvas.getContext('2d')
  if (!context) return
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, (w - cw) * x / 100, (h - ch) * y / 100, cw, ch, 0, 0, canvas.width, canvas.height)
}

export const loadImage = (url: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => resolve(image)
  image.onerror = () => reject(new Error('Photo illisible'))
  image.src = url
})
