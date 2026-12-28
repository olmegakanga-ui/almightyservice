import { FRAGMENT, VERTEX } from './shader'
import { bothDates, drawCrop, formatDay, loadImage, RATIOS, type SaveTheDateConfig } from './config'

export const FILM = '/films/satin-bordeaux-v1'

type Quad = number[]
interface Track {
  plans: { w: number; h: number; gold: boolean; t: [Quad, number, Quad?, number?][] }[]
  final: [Quad, Quad, [number, number]][]
}
type Line = [text: string, font: string, size: number, y: number, color?: string, max?: number]

const FPS = 24, SHOT = 85
const SCRIPT = '400 $px "Pinyon Script",cursive', SERIF = '600 $px "Bodoni Moda",serif', SANS = '500 $px "DM Sans Variable",sans-serif'

// Unités de texture. PHOTO sert au cadre, ou au second tirage pendant le plan des photos.
const VIDEO = 0, PHOTO = 1, CARD = 2, SUPPORT = 3, PRINT1 = 7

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

function sheets(config: SaveTheDateConfig, track: Track) {
  const { name1, name2, place, events } = config
  const wine = '#6d0c2e', dark = '#3a2229'
  const size = (i: number) => [track.plans[i].w, track.plans[i].h] as const
  const month = { month: 'long', year: 'numeric' } as const

  const title = sheet(...size(0), 1024, 1024, [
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

  const names = sheet(...size(3), 1024, 1024, [
    [name1, SCRIPT, 300, 440], ['&', SCRIPT, 190, 660], [name2, SCRIPT, 300, 900, '#000', 930], ['-', '', 150, 1010],
  ])

  const lines: Line[] = [[`${name1} & ${name2}`, SCRIPT, 116, 106, '#7a0f34'], ['-', '', 90, 137, '#a8743f']]
  let y = 200
  for (const { date, title: label } of events) {
    lines.push([formatDay(date, { day: 'numeric', ...month }), SERIF, 58, y, '#1c0a10'])
    const cut = label.length < 42 ? -1 : label.lastIndexOf(' et ')
    for (const row of cut > 0 ? [label.slice(0, cut), label.slice(cut + 1)] : [label]) lines.push([row, SANS, 43, y += 47, '#5e2338', 900])
    y += 74
  }
  lines.push([place, SERIF, 54, Math.min(500, y + 4), '#7a0f34'])

  return { shots: [title, ...days, names], card: sheet(1.9, 1.02, 2048, 1024, lines) }
}

export interface Film {
  /** Joue le film puis la boucle finale ; `ended` est appelé quand la caméra s'arrête. */
  play: (ended: () => void) => void
  destroy: () => void
}

/** Prépare le film. Rejette si le navigateur ne sait pas l'afficher. */
export async function createFilm(canvas: HTMLCanvasElement, main: HTMLVideoElement, loop: HTMLVideoElement, config: SaveTheDateConfig): Promise<Film> {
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
  for (let unit = 0; unit < 8; unit++) {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, unit === VIDEO ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR)
  }
  const put = (unit: number, source: HTMLCanvasElement | HTMLVideoElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source)
    if (unit !== VIDEO) gl.generateMipmap(gl.TEXTURE_2D)
  }
  const { shots, card } = sheets(config, track)
  shots.forEach((shot, i) => put(SUPPORT + i, shot))
  put(CARD, card)
  put(PRINT1, print1)
  let shown: HTMLCanvasElement | null = null
  const show = (photo: HTMLCanvasElement) => { if (shown !== photo) { put(PHOTO, photo); shown = photo } }
  show(print2)

  const finalStart = track.plans.length * SHOT
  let current = main

  const draw = (time: number) => {
    if (current.readyState < 2) return
    put(VIDEO, current)
    const f = Math.max(0, time * FPS), index = Math.floor((f + 0.02) / SHOT), plan = track.plans[index]
    if (plan) {
      const n = Math.min(SHOT - 1, Math.max(0, f - index * SHOT)), i = Math.floor(n), t = n - i
      const a = plan.t[i], b = plan.t[Math.min(SHOT - 1, i + 1)]
      gl.uniformMatrix3fv(u.hs, false, toUnit(mixAll(a[0], b[0], t)))
      const pair = a[2] && b[2]
      gl.uniform4f(u.sp, plan.w, plan.h, mix(a[1], b[1], t), pair ? 2 : plan.gold ? 1 : 0)
      if (a[2] && b[2]) {
        show(print2)
        gl.uniform1i(u.pl, PRINT1); gl.uniform1i(u.pm, PHOTO)
        gl.uniformMatrix3fv(u.ht, false, toUnit(mixAll(a[2], b[2], t)))
        gl.uniform1f(u.b2, mix(a[3] ?? 0, b[3] ?? 0, t))
      } else { gl.uniform1i(u.pl, SUPPORT + index); gl.uniform1i(u.pm, SUPPORT + index) }
    } else {
      show(frame)
      const last = track.final.length - 1, n = Math.min(last, f - finalStart), i = Math.floor(n), t = n - i
      const a = track.final[i], b = track.final[Math.min(last, i + 1)]
      gl.uniform4f(u.sp, 0, 0, 0, 0)
      gl.uniform1i(u.pl, SUPPORT); gl.uniform1i(u.pm, SUPPORT)
      gl.uniformMatrix3fv(u.hp, false, toUnit(mixAll(a[0], b[0], t)))
      gl.uniformMatrix3fv(u.hc, false, toUnit(mixAll(a[1], b[1], t)))
      gl.uniform2fv(u.b, mixAll(a[2], b[2], t).map(v => Math.max(0, v - 0.006) * 0.8))
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  // Lecture : chaque image dessinée correspond à l'image vidéo réellement affichée
  let run = 0
  const follow = (video: HTMLVideoElement, id: number) => {
    const time = (media: number) => (video === loop ? 999 : media)
    if ('requestVideoFrameCallback' in video) {
      video.requestVideoFrameCallback((_, meta) => {
        if (id !== run || video !== current) return
        draw(time(meta.mediaTime))
        follow(video, id)
      })
    } else {
      requestAnimationFrame(() => {
        if (id !== run || video !== current) return
        draw(time((video as HTMLVideoElement).currentTime))
        follow(video, id)
      })
    }
  }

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
        if (id !== run || current === loop) return
        onReady(loop, () => {
          if (id !== run) return
          current = loop
          draw(999)
          ended()
          if (!still) loop.play().then(() => follow(loop, id)).catch(() => {})
        })
      }
      loop.pause()
      current = main
      main.onended = finish
      main.currentTime = 0
      if (still) finish()
      else main.play().then(() => follow(main, id)).catch(finish)
    },
    destroy() {
      run++
      main.pause(); loop.pause()
      main.onended = null
      urls.forEach(url => URL.revokeObjectURL(url))
    },
  }
}
