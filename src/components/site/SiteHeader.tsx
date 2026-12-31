'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import styles from './site.module.css'

const LINKS = [
  { href: '/evenements', label: 'Événements' },
  { href: '/digital-it', label: 'Digital & IT' },
  { href: '/realisations', label: 'Réalisations' },
  { href: '/demo',       label: 'Tester une invitation' },
  { href: '/#contact',   label: 'Contact' },
]

export default function SiteHeader() {
  const pathname        = usePathname()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className={styles.header} onKeyDown={e => { if (e.key === 'Escape') close() }}>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.logoLink} onClick={close}>
          <Image src="/images/logo-almighty-service.webp" alt="Almighty Service, accueil" width={829} height={176} sizes="230px" loading="eager" className={styles.logo} />
        </Link>
        <button type="button" className={styles.burger} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(o => !o)}>
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          Menu
        </button>
        <nav id="menu" aria-label="Menu principal" className={open ? `${styles.nav} ${styles.navOpen}` : styles.nav}>
          {LINKS.map(link => (
            <Link key={link.href} href={link.href} onClick={close} aria-current={pathname === link.href ? 'page' : undefined}>{link.label}</Link>
          ))}
          <Link href="/admin/login" prefetch={false} onClick={close}>Espace client</Link>
          <Link href="/devis" onClick={close} className={styles.navCta}>Demander un devis</Link>
        </nav>
      </div>
    </header>
  )
}
