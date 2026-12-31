'use client'

import { useEffect, useRef } from 'react'
import { loadButterfly, FRAME_H, FRAME_W, type Sprite } from '@/lib/butterfly'
import styles from './SealedIntro.module.css'

interface Props {
  color: string
  /** Heure (performance.now) du début de l'ouverture ; null tant que l'enveloppe est fermée. */
  since: number | null
  /** L'invité quitte la carte : le papillon s'envole. */
  leaving: boolean
}

const FLIGHT = 20, REST = 28 // images du battement, puis des ailes au repos (ouvertes → fermées)
const START = 1.7, LAND = 4.7, AWAY = 10.4

type Pose = [t: number, x: number, y: number, size: number, turn: number]
// Trajet, en part de l'écran, depuis le pli de l'enveloppe jusqu'au-dessus des noms.
const PATH: Pose[] = [
  [0, 0.5, 0.52, 0.12, -10], [0.45, 0.42, 0.45, 0.4, -34], [0.95, 0.63, 0.36, 0.66, 30], [1.5, 0.34, 0.25, 0.92, -38],
  [2.05, 0.61, 0.15, 1.04, 24], [2.55, 0.49, 0.205, 1.03, -14], [3, 0.5, 0.225, 0.95, -9],
]

function along(t: number) {
  const last = PATH.length - 1
  const i = Math.max(0, Math.min(last - 1, PATH.findIndex(p => p[0] > t) - 1))
  if (t >= PATH[last][0]) return PATH[last].slice(1)
  const a = PATH[Math.max(0, i - 1)], b = PATH[i], c = PATH[i + 1], d = PATH[Math.min(last, i + 2)]
  const u = (t - b[0]) / (c[0] - b[0])
  return [1, 2, 3, 4].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3))
}

export default function Butterfly({ color, since, leaving }: Props) {
  const body  = useRef<HTMLCanvasElement>(null)
  const shade = useRef<HTMLCanvasElement>(null)
  const sprite = useRef<Sprite | null>(null)
  const gone  = useRef(false)

  useEffect(() => { gone.current = leaving }, [leaving])

  useEffect(() => {
    let cancelled = false
    loadButterfly(color).then(result => { if (!cancelled) sprite.current = result })
      .catch(reason => console.warn('Papillon indisponible :', reason))
    return () => { cancelled = true }
  }, [color])

  useEffect(() => {
    if (since === null) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ink = body.current!.getContext('2d')!, dark = shade.current!.getContext('2d')!
    let handle = 0, beat = 0, before = since, away = 0

    const tick = (now: number) => {
      handle = requestAnimationFrame(tick)
      const t = (now - since) / 1000, step = Math.min(0.05, Math.max(0, (now - before) / 1000))
      before = now
      const source = sprite.current
      // À la fermeture de l'enveloppe, une dernière image peut arriver après le retrait des toiles.
      if (!source || !body.current || !shade.current || (t < START && !still)) return
      if (!away && !still && (gone.current || t > AWAY)) away = t

      let [x, y, size, turn] = along(still ? 9 : t - START)
      let lift = still ? 0 : Math.min(1, Math.max(0, (LAND - t) / 0.7)) // 1 en vol, 0 posé sur le papier
      let frame: number
      if (away) {
        const u = t - away
        lift = Math.min(1, u * 3)
        x += 0.10 * Math.sin(u * 5) + 0.34 * u * u; y -= 0.05 * u + 0.42 * u * u; turn += 26 * Math.min(1, u * 2) + 14 * Math.sin(u * 7); size += 0.35 * u
      }
      if (lift > 0 && !still) {
        // Battements rapides et irréguliers ; le corps monte à chaque coup d'aile.
        beat += step * (7.2 + 1.8 * Math.sin(t * 3.1) + 1.1 * Math.sin(t * 7.7))
        frame = Math.floor((beat % 1) * FLIGHT)
        y += 0.011 * Math.sin(beat * 2 * Math.PI + 0.6) * lift
        turn += 5 * Math.sin(t * 9) * lift
      } else {
        // Posé : il ouvre et referme lentement les ailes, avec de courtes pauses.
        const r = still ? 0 : t - LAND
        const wave = 0.5 - 0.5 * Math.cos(r * 1.9 + 0.5 * Math.sin(r * 0.9))
        frame = FLIGHT + Math.round((0.05 + 0.72 * wave ** 1.5) * (REST - 1))
        turn += 1.6 * Math.sin(r * 0.8)
      }

      const { width: w, height: h } = body.current.parentElement!.getBoundingClientRect()
      const wide = Math.min(w * 0.56, h * 0.36, 300) * size, high = wide * FRAME_H / FRAME_W
      const cx = source.columns, sx = (frame % cx) * FRAME_W, sy = Math.floor(frame / cx) * FRAME_H
      ink.clearRect(0, 0, FRAME_W, FRAME_H)
      ink.drawImage(source.sheet, sx, sy, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H)
      // L'ombre est une silhouette minuscule agrandie : douce, sans filtre coûteux.
      dark.globalCompositeOperation = 'copy'
      dark.drawImage(source.sheet, sx, sy, FRAME_W, FRAME_H, 6, 5, dark.canvas.width - 12, dark.canvas.height - 10)
      dark.globalCompositeOperation = 'source-in'
      dark.fillStyle = '#24150f'
      dark.fillRect(0, 0, dark.canvas.width, dark.canvas.height)

      const place = (node: HTMLCanvasElement, dx: number, dy: number, grow: number) => {
        node.style.width = `${wide * grow}px`
        node.style.height = `${high * grow}px`
        node.style.transform = `translate(${x * w - wide * grow / 2 + dx}px, ${y * h - high * grow / 2 + dy}px) rotate(${turn}deg)`
      }
      const shown = still ? 1 : Math.min(1, (t - START) * 5)
      body.current.style.opacity = String(shown)
      shade.current.style.opacity = String(shown * (0.42 - 0.2 * lift))
      place(body.current, 0, 0, 1)
      place(shade.current, wide * (0.035 + 0.13 * lift), wide * (0.05 + 0.17 * lift), 1.1 + 0.08 * lift)
    }
    handle = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(handle)
  }, [since])

  return (
    <>
      <canvas ref={shade} className={styles.butterfly} width={72} height={60} aria-hidden="true" />
      <canvas ref={body} className={styles.butterfly} width={FRAME_W} height={FRAME_H} aria-hidden="true" />
    </>
  )
}
