import { FRAGMENT, VERTEX } from './shader'
import { bothDates, drawCrop, formatDay, loadImage, RATIOS, type SaveTheDateConfig } from './config'

export const FILM = '/films/satin-bordeaux-v3'

type Quad = number[]
interface Track {
  plans: { w: number; h: number; gold: boolean; t: [Quad, number, Quad?, number?][] }[]
  final: [Quad, Quad, [number, number]][]
}
type Line = [text: string, font: string, size: number, y: number, color?: string, max?: number]

// Le film est ralenti : 15 images de suivi par seconde, soit 5,7 s par plan.
const FPS = 15, SHOT = 85
const SCRIPT = '400 $px "Pinyon Script",cursive', SERIF = '600 $px "Bodoni Moda",serif', SANS = '500 $px "DM Sans Variable",sans-serif'

// Unités de texture. Toutes les images sont envoyées à la carte graphique avant la
// lecture : pendant le film, on ne fait que choisir laquelle est affichée.
const VIDEO = 0, PHOTO = 1, CARD = 2, SUPPORT = 3, SUPPORT_2 = 4

// Ordre des plans : titre, première date, deuxième date, thème, prénoms, tirages, cadre
const DAYS = 1, THEME = 3, NAMES = 4, PRINTS = 5

/** Version « invitation » du film : adressée à un invité, pour une seule date. */
export interface FilmInvite { guest: string; date: string; time: string; venue: string }

/** Homographie de l'image vers le carré unité, à partir des quatre coins du support. */
function toUnit([x0, y0, x1, y1, x2, y2, x3, y3]: Quad) {
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3
  const dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3
  const det = dx1 * dy2 - dx2 * dy1
  const g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0
  const d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0
  return [e - f * h, f * g - d, d * h - e * g, c * h - b, a - c * g, b * g - a * h, b * f - c * e, c * d - a * f, a * e - b * d]
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mixAll = (a: number[], b: number[], t: number) => a.map((v, i) => mix(v, b[i], t))

function sheet(w: number, h: number, width: number, height: number, lines: Line[]) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const x = canvas.getContext('2d')
  if (!x) return canvas
  x.fillStyle = '#fff'
  x.fillRect(0, 0, width, height)
  // Repère de 1000 unités de large, quel que soit le support
  x.scale(width / 1000, height / (1000 * h / w))
  x.textAlign = 'center'
  for (const [text, font, start, y, color = '#000', max = 860] of lines) {
    x.fillStyle = color
    if (text === '-') { x.fillRect(500 - start / 2, y, start, 3.5); continue }
    let size = start
    do { x.font = font.replace('$', String(size)); size -= 3 } while (x.measureText(text).width > max && size > 16)
    x.fillText(text, 500, y)
  }
  return canvas
}

/** Coupe un nom long en deux lignes à peu près égales. */
function twoLines(text: string) {
  const words = text.split(' ')
  if (text.length < 15 || words.length < 2) return [text]
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
  return cuts.reduce((best, cut) => (Math.abs(cut[0].length - cut[1].length) < Math.abs(best[0].length - best[1].length) ? cut : best))
}

function sheets(config: SaveTheDateConfig, track: Track, invite?: FilmInvite) {
  const { name1, name2, place, events } = config
  const wine = '#6d0c2e', dark = '#3a2229'
  const size = (i: number) => [track.plans[i].w, track.plans[i].h] as const
  const month = { month: 'long', year: 'numeric' } as const

  const guest = invite ? twoLines(invite.guest) : []
  const title = invite ? sheet(...size(0), 1024, 1024, [
    ['Invitation', SCRIPT, 215, 275], ['-', '', 150, 350], ['pour', SANS, 54, 450],
    ...guest.map((row, m): Line => [row, SERIF, guest.length > 1 ? 96 : 112, (guest.length > 1 ? 565 : 615) + m * 112]),
    ['au mariage de', SANS, 50, 790], [`${name1} & ${name2}`, SCRIPT, 125, 925],
  ]) : sheet(...size(0), 1024, 1024, [
    ['Save', SCRIPT, 320, 290], ['the', SCRIPT, 125, 410], ['Date', SCRIPT, 320, 635], ['-', '', 150, 720],
    [bothDates(config), SERIF, 86, 835], [place, SANS, 56, 935],
  ])

  const days = events.map(({ date, title: label }, i) => {
    const rows = label.length > 22
      ? label.replace(/,\s*/g, ',|').replace(/\s+(?=et\s)/, '|').split('|').map(row => row.replace(/^et\s+/, '& ')).slice(0, 3)
      : [label]
    const n = rows.length, step = n > 2 ? 132 : 155, base = n > 2 ? 435 : n > 1 ? 365 : 380
    const z = n === 2 ? 240 : 270
    const weekday = formatDay(date, { weekday: 'long' })
    return sheet(...size(i + 1), 1024, 1024, [
      ...rows.map((row, m): Line => [row, SCRIPT, n > 2 ? 132 : n > 1 ? 150 : 165, base - (n - 1 - m) * step, wine]),
      ['-', '', 120, z + 240, dark], [weekday[0].toUpperCase() + weekday.slice(1), SANS, 64, z + 325, dark],
      [String(Number(date.slice(8))), SERIF, 400, z + 690, wine], [formatDay(date, month), SERIF, 100, z + 840, wine],
      [place, SANS, 64, z + 950, dark],
    ])
  })

  const style = config.theme.title.replace(/\s+(?:et|&)\s+/, '|& ').split('|')
  const theme = sheet(...size(THEME), 1024, 1024, [
    ['Thème de la soirée', SANS, 58, 200],
    ...style.map((row, m): Line => [row, SCRIPT, style.length > 1 ? 185 : 210, (style.length > 1 ? 405 : 500) + m * 190, '#000', 820]),
    ['-', '', 130, 700],
    [config.theme.colors ? 'Couleurs' : '', SANS, 58, 800], [config.theme.colors, SERIF, 82, 1320, '#000', 820],
  ])

  const names = sheet(...size(4), 1024, 1024, [
    [name1, SCRIPT, 300, 440], ['&', SCRIPT, 190, 660], [name2, SCRIPT, 300, 900, '#000', 930], ['-', '', 150, 1010],
  ])

  const lines: Line[] = [[`${name1} & ${name2}`, SCRIPT, 116, 106, '#7a0f34'], ['-', '', 90, 137, '#a8743f']]
  if (invite) {
    lines.push(
      [formatDay(invite.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), SERIF, 62, 225, '#2b1219'],
      [`à ${invite.time}`, SANS, 46, 290, '#5e2338'], [invite.venue, SERIF, 54, 385, '#7a0f34'], [invite.guest, SCRIPT, 78, 485, '#5e2338'],
    )
    return { shots: [title, ...days, theme, names], card: sheet(1.9, 1.02, 2048, 1024, lines) }
  }
  let y = 200
  for (const { date, title: label } of events) {
    lines.push([formatDay(date, { day: 'numeric', ...month }), SERIF, 58, y, '#1c0a10'])
    const cut = label.length < 42 ? -1 : label.lastIndexOf(' et ')
    for (const row of cut > 0 ? [label.slice(0, cut), label.slice(cut + 1)] : [label]) lines.push([row, SANS, 43, y += 47, '#5e2338', 900])
    y += 74
  }
  lines.push([place, SERIF, 54, Math.min(500, y + 4), '#7a0f34'])

  return { shots: [title, ...days, theme, names], card: sheet(1.9, 1.02, 2048, 1024, lines) }
}

export interface Film {
  /** Joue le film puis la boucle finale ; `ended` est appelé quand la caméra s'arrête. */
  play: (ended: () => void) => void
  pause: () => void
  /** Reprend le film là où il s'est arrêté (sans effet s'il est terminé). */
  resume: () => void
  destroy: () => void
}

/** Prépare le film. Rejette si le navigateur ne sait pas l'afficher. */
export async function createFilm(canvas: HTMLCanvasElement, main: HTMLVideoElement, loop: HTMLVideoElement, config: SaveTheDateConfig, invite?: FilmInvite): Promise<Film> {
  const context = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false })
  if (!context) throw new Error('WebGL indisponible')
  const gl: WebGLRenderingContext = context

  const urls: string[] = []
  // Vidéo chargée d'un bloc : lecture et retour au début fiables, y compris sur iPhone
  const load = async (video: HTMLVideoElement, name: string) => {
    const response = await fetch(`${FILM}/${name}`)
    if (!response.ok) throw new Error('Film introuvable')
    const url = URL.createObjectURL(new Blob([await response.blob()], { type: 'video/mp4' }))
    urls.push(url)
    video.src = url
    video.load()
  }
  const fonts = document.fonts
    ? Promise.all(['400 40px "Pinyon Script"', '600 40px "Bodoni Moda"', '500 40px "DM Sans Variable"'].map(f => document.fonts.load(f, 'éà&5'))).catch(() => null)
    : null
  const crop = async (key: keyof SaveTheDateConfig['photos']) => {
    const target = document.createElement('canvas')
    target.width = target.height = 1024
    const { url, ...frame } = config.photos[key]
    if (url) {
      try { drawCrop(await loadImage(url), target, RATIOS[key], frame); return target } catch { /* support laissé vide */ }
    }
    const x = target.getContext('2d')
    if (x) { x.fillStyle = '#efe6e2'; x.fillRect(0, 0, 1024, 1024) }
    return target
  }

  const [track, frame, print1, print2] = await Promise.all([
    fetch(`${FILM}/suivi.json`).then(r => { if (!r.ok) throw new Error('Film introuvable'); return r.json() as Promise<Track> }),
    crop('frame'), crop('print1'), crop('print2'), load(main, 'film.mp4'), load(loop, 'boucle.mp4'), fonts,
  ])

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Affichage impossible')
    return shader
  }
  const program = gl.createProgram()!
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.bindAttribLocation(program, 0, 'q')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Affichage impossible')
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const u = { hp: at('hp'), hc: at('hc'), b: at('b'), hs: at('hs'), ht: at('ht'), sp: at('sp'), b2: at('b2'), pl: at('pl'), pm: at('pm') }
  gl.uniform1i(at('v'), VIDEO); gl.uniform1i(at('ph'), PHOTO); gl.uniform1i(at('ca'), CARD)
  const fill = (source: HTMLCanvasElement | HTMLVideoElement) => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source)
  const texture = (source?: HTMLCanvasElement) => {
    const result = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + VIDEO)
    gl.bindTexture(gl.TEXTURE_2D, result)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, source ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
    if (source) { fill(source); gl.generateMipmap(gl.TEXTURE_2D) }
    return result
  }
  const show = (unit: number, image: WebGLTexture | null) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, image)
  }
  const { shots, card } = sheets(config, track, invite)
  const supports = shots.map(texture), framed = texture(frame), first = texture(print1), second = texture(print2)
  const picture = texture()
  gl.uniform1i(u.pl, SUPPORT); gl.uniform1i(u.pm, SUPPORT_2)
  show(PHOTO, framed); show(CARD, texture(card)); show(SUPPORT, supports[0]); show(SUPPORT_2, second)

  const finalStart = track.plans.length * SHOT
  let current = main
  // Plans non montrés : thème absent, et pour une invitation l'autre date et le livret.
  const skipped = new Set<number>()
  if (!config.theme.title) skipped.add(THEME)
  if (invite) skipped.add(invite.date === config.events[0].date ? DAYS + 1 : DAYS).add(NAMES)

  const draw = (time: number) => {
    if (current.readyState < 2) return
    show(VIDEO, picture)
    fill(current)
    const f = Math.max(0, time * FPS), index = Math.floor((f + 0.02) / SHOT), plan = track.plans[index]
    if (plan) {
      const n = Math.min(SHOT - 1, Math.max(0, f - index * SHOT)), i = Math.floor(n), t = n - i
      const a = plan.t[i], b = plan.t[Math.min(SHOT - 1, i + 1)]
      gl.uniformMatrix3fv(u.hs, false, toUnit(mixAll(a[0], b[0], t)))
      const pair = a[2] && b[2]
      gl.uniform4f(u.sp, plan.w, plan.h, mix(a[1], b[1], t), pair ? 2 : plan.gold ? 1 : 0)
      show(SUPPORT, index === PRINTS ? first : supports[index])
      if (a[2] && b[2]) {
        gl.uniformMatrix3fv(u.ht, false, toUnit(mixAll(a[2], b[2], t)))
        gl.uniform1f(u.b2, mix(a[3] ?? 0, b[3] ?? 0, t))
      }
    } else {
      const last = track.final.length - 1, n = Math.min(last, f - finalStart), i = Math.floor(n), t = n - i
      const a = track.final[i], b = track.final[Math.min(last, i + 1)]
      gl.uniform4f(u.sp, 0, 0, 0, 0)
      gl.uniformMatrix3fv(u.hp, false, toUnit(mixAll(a[0], b[0], t)))
      gl.uniformMatrix3fv(u.hc, false, toUnit(mixAll(a[1], b[1], t)))
      gl.uniform2fv(u.b, mixAll(a[2], b[2], t).map(v => Math.max(0, v - 0.006) * 0.8))
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  // Lecture : chaque image dessinée correspond à l'image vidéo réellement affichée
  let run = 0
  const next = (video: HTMLVideoElement, then: (time: number) => void) => {
    if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback((_, meta) => then(meta.mediaTime))
    else requestAnimationFrame(() => then((video as HTMLVideoElement).currentTime))
  }
  const follow = (video: HTMLVideoElement, id: number) => next(video, time => {
    if (id !== run || video !== current) return
    const shot = Math.floor((time * FPS + 0.02) / SHOT)
    if (video === main && skipped.has(shot)) {
      if (!main.seeking) main.currentTime = ((shot + 1) * SHOT + 0.5) / FPS
    } else draw(video === loop ? 999 : time)
    follow(video, id)
  })
  // La boucle ne remplace la dernière image du film qu'une fois réellement visible :
  // une vidéo pas encore lue s'afficherait en noir.
  const handOver = (id: number, tries = 0) => next(loop, time => {
    if (id !== run) return
    if (time > 0 || tries > 30) { current = loop; draw(999); follow(loop, id) } else handOver(id, tries + 1)
  })

  const onReady = (video: HTMLVideoElement, then: () => void) => {
    if (video.readyState > 1) then()
    else video.addEventListener('loadeddata', then, { once: true })
  }
  onReady(main, () => { if (!run) draw(0) })

  return {
    play(ended) {
      const id = ++run
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches
      const finish = () => {
        if (id !== run) return
        ended()
        loop.currentTime = 0
        loop.play().then(() => handOver(id)).catch(() => {})
      }
      // Sans animation : directement la dernière image du film
      const last = () => {
        main.onseeked = () => { main.onseeked = null; if (id === run) { draw(999); ended() } }
        main.currentTime = Math.max(0, main.duration - 0.05)
      }
      loop.pause()
      current = main
      main.onseeked = null
      main.onended = finish
      if (still) { onReady(main, last); return }
      main.currentTime = 0
      main.play().then(() => follow(main, id)).catch(() => { if (id === run) onReady(main, last) })
    },
    pause() { main.pause() },
    resume() { if (run && current === main && !main.ended) main.play().catch(() => {}) },
    destroy() {
      run++
      main.pause(); loop.pause()
      main.onended = null
      urls.forEach(url => URL.revokeObjectURL(url))
    },
  }
}
