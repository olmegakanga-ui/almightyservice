'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { FRAMES_PER_SERVICE, SERVICES, STAGE_DIR, STAGE_FRAMES } from '@/lib/services'
import styles from './ServiceStage.module.css'

const COUNT = SERVICES.length
const REST_MS = 3600
const TURN_MS = 1100

const wrap = (n: number, m: number) => ((n % m) + m) % m
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const fileOf = (f: number, rest: boolean) =>
  `${STAGE_DIR}/${rest ? 'a' : 'm'}${String(f).padStart(3, '0')}.webp`

type Props = { children: React.ReactNode; action: React.ReactNode }

/** Plateau 3D précalculé : il tourne pour amener le service choisi devant. */
export default function ServiceStage({ children, action }: Props) {
  const [active, setActive] = useState(0)
  const [ready, setReady]   = useState(false)

  const canvas   = useRef<HTMLCanvasElement>(null)
  const stage    = useRef<HTMLDivElement>(null)
  const rests    = useRef<Record<number, HTMLImageElement>>({})
  const moves    = useRef<Record<number, HTMLImageElement>>({})
  const position = useRef(0)            // en images, sans repli : 80 = un tour
  const raf      = useRef(0)
  const touched  = useRef(false)
  const drag     = useRef<{ x: number; y: number; from: number; on: boolean } | null>(null)

  const draw = useCallback(() => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const f = wrap(Math.round(position.current), STAGE_FRAMES)
    const still = Math.abs(position.current - Math.round(position.current)) < 0.001
    let img: HTMLImageElement | undefined = still || !moves.current[f] ? rests.current[f] : undefined
    img = img || moves.current[f]
    // Image pas encore arrivée : on prend la plus proche.
    for (let d = 1; !img && d <= STAGE_FRAMES / 2; d++) {
      const a = wrap(f - d, STAGE_FRAMES), b = wrap(f + d, STAGE_FRAMES)
      img = moves.current[a] || rests.current[a] || moves.current[b] || rests.current[b]
    }
    if (!img) return
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.drawImage(img, 0, 0, c.width, c.height)
  }, [])

  const turnTo = useCallback((target: number, duration = TURN_MS) => {
    cancelAnimationFrame(raf.current)
    const from = position.current
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setActive(wrap(Math.round(target / FRAMES_PER_SERVICE), COUNT))
    if (calm || from === target) { position.current = target; draw(); return }
    let start = 0
    const step = (now: number) => {
      if (!start) start = now
      const t = Math.min(1, (now - start) / duration)
      position.current = t === 1 ? target : from + (target - from) * ease(t)
      draw()
      if (t < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }, [draw])

  /** Va au service demandé par le chemin le plus court. */
  const show = useCallback((index: number) => {
    touched.current = true
    const here = position.current
    const goal = index * FRAMES_PER_SERVICE
    const delta = wrap(goal - here + STAGE_FRAMES / 2, STAGE_FRAMES) - STAGE_FRAMES / 2
    const steps = Math.max(1, Math.abs(delta) / FRAMES_PER_SERVICE)
    turnTo(Math.round(here + delta), TURN_MS * (0.6 + 0.4 * steps))
  }, [turnTo])

  // Chargement : les cinq arrêts d'abord, puis la rotation.
  useEffect(() => {
    let gone = false
    const load = (f: number, rest: boolean) => new Promise<void>(done => {
      const img = new window.Image()
      img.onload = () => {
        if (!gone) (rest ? rests : moves).current[f] = img
        done()
      }
      img.onerror = () => done()
      img.src = fileOf(f, rest)
    })
    const run = async () => {
      const stops = SERVICES.map((_, i) => i * FRAMES_PER_SERVICE)
      await Promise.all(stops.map(f => load(f, true)))
      if (gone || !rests.current[0]) return
      draw()
      setReady(true)
      const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
      if (saver) return
      const queue: number[] = []
      for (const gap of [4, 2, 1])
        for (let f = 0; f < STAGE_FRAMES; f += gap)
          if (f % FRAMES_PER_SERVICE && !queue.includes(f)) queue.push(f)
      const worker = async () => { while (!gone && queue.length) await load(queue.shift()!, false) }
      await Promise.all(Array.from({ length: 6 }, worker))
      if (gone || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      // Un tour de présentation, un seul, qui s'arrête dès qu'on touche.
      for (let i = 1; i <= COUNT; i++) {
        await new Promise(r => setTimeout(r, i === 1 ? 1400 : REST_MS))
        if (gone || touched.current) return
        turnTo(i * FRAMES_PER_SERVICE)
      }
    }
    if (document.readyState === 'complete') run()
    else window.addEventListener('load', run, { once: true })
    return () => { gone = true; window.removeEventListener('load', run); cancelAnimationFrame(raf.current) }
  }, [draw, turnTo])

  const onDown = (e: React.PointerEvent) => {
    if (!ready || e.button > 0) return
    drag.current = { x: e.clientX, y: e.clientY, from: position.current, on: false }
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.on) {
      if (Math.abs(dx) < 8) return
      d.on = true; d.x = e.clientX; d.from = position.current
      touched.current = true
      cancelAnimationFrame(raf.current)
      stage.current?.setPointerCapture?.(e.pointerId)
      return
    }
    const width = stage.current?.offsetWidth || 400
    position.current = d.from - (dx / width) * STAGE_FRAMES * 0.45
    draw()
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (!d?.on) return
    // On finit dans le sens du geste, sur le service suivant.
    const moved = (position.current - d.from) / FRAMES_PER_SERVICE
    const start = Math.round(d.from / FRAMES_PER_SERVICE)
    const jump = Math.abs(moved) < 0.15 ? 0 : Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved)))
    turnTo((start + jump) * FRAMES_PER_SERVICE, 600)
  }

  return (
    <div className={styles.layout}>
      <div className={styles.intro}>{children}</div>

      <div
        ref={stage}
        className={styles.stage}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        aria-hidden="true"
      >
        <div className={styles.box}>
          <Image
            src={fileOf(0, true)}
            alt=""
            width={960}
            height={825}
            sizes="(max-width: 900px) 100vw, 640px"
            loading="eager"
            fetchPriority="high"
            draggable={false}
            className={ready ? styles.hidden : styles.poster}
          />
          <canvas ref={canvas} width={960} height={825} className={styles.canvas} />
        </div>
      </div>

      <div className={styles.side}>
      <ul className={styles.list}>
        {SERVICES.map((s, i) => (
          <li key={s.id} className={i === active ? styles.on : undefined}>
            <button type="button" onClick={() => show(i)} aria-pressed={i === active}>
              <span className={styles.name}>{s.name}</span>
              <span className={styles.short}>{s.short}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.action}>{action}</div>
      </div>
    </div>
  )
}
