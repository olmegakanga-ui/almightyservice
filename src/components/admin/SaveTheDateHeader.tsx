'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './SaveTheDate.module.css'

const PAGES = [['', 'Réponses'], ['/reglages', 'Réglages'], ['/acces', 'Accès des mariés']]

export default function SaveTheDateHeader({ eventId, names, admin }: { eventId: string; names: string; admin: boolean }) {
  const pathname = usePathname()
  const base = `/admin/events/${eventId}/save-the-date`
  return (
    <header>
      <p className={styles.over}>{names}</p>
      <h1 className={styles.title}>Save the date</h1>
      {admin && (
        <nav className={styles.tabs} aria-label="Pages du save the date">
          {PAGES.map(([path, label]) => (
            <Link key={path} href={base + path} aria-current={pathname === base + path ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
      )}
    </header>
  )
}
