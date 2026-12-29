'use client'

import type { CSSProperties } from 'react'
import styles from './Petals.module.css'

// Trajectoires fixes : même rendu côté serveur et côté navigateur.
const spread = (i: number, step: number) => ((i * step) % 100) / 100

/** Pluie de pétales jouée une fois, par-dessus la page, sans gêner les touches. */
export default function Petals({ count = 26, delay = 0, behind = false }: { count?: number; delay?: number; behind?: boolean }) {
  return (
    <div className={styles.rain} style={behind ? { zIndex: 0 } : undefined} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const size = 16 + spread(i, 37) * 22
        return (
          <i key={i} style={{
            left: `${spread(i, 61) * 100}%`, width: size, height: size,
            animationDelay: `${delay + spread(i, 29) * 1.8}s`, animationDuration: `${3.6 + spread(i, 43) * 2.4}s`,
            '--drift': `${(spread(i, 71) - 0.5) * 160}px`, '--turn': `${(i % 2 ? 1 : -1) * (260 + spread(i, 53) * 360)}deg`,
          } as CSSProperties} />
        )
      })}
    </div>
  )
}
