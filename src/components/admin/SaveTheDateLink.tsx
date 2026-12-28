'use client'

import { useState, useSyncExternalStore } from 'react'
import { Check, Copy, ExternalLink, Share2 } from 'lucide-react'
import styles from './SaveTheDate.module.css'

const never = () => () => {}
// L'ancienne adresse est bloquée chez Airtel : on partage toujours la nouvelle.
const publicOrigin = () => (window.location.hostname === 'almightyservice.vercel.app' ? 'https://www.almightyservice.com' : window.location.origin)

export default function SaveTheDateLink({ token, enabled, names }: { token: string; enabled: boolean; names: string }) {
  const [copied, setCopied] = useState(false)
  const origin = useSyncExternalStore(never, publicOrigin, () => '')
  const url = `${origin}/save-the-date/${token}`
  const message = encodeURIComponent(`${names} se marient ! Réservez la date et dites-nous si vous serez là : ${url}`)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { window.prompt('Copiez ce lien :', url) }
  }

  return (
    <div className={styles.link}>
      <p className={styles.label}>Lien unique, le même pour tout le monde</p>
      <p className={styles.url}>{url}</p>
      {!enabled && <p className={styles.warn}>Page fermée : vous seuls pouvez l’ouvrir. Ouvrez-la dans Paramètres avant de partager le lien.</p>}
      <div className={styles.row}>
        <button type="button" className={styles.button} onClick={copy}>{copied ? <><Check size={15} /> Copié</> : <><Copy size={15} /> Copier</>}</button>
        <a className={styles.button} href={`/save-the-date/${token}`} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Voir la page</a>
        {enabled && <a className={styles.button} href={`https://wa.me/?text=${message}`} target="_blank" rel="noreferrer"><Share2 size={15} /> WhatsApp</a>}
      </div>
    </div>
  )
}
