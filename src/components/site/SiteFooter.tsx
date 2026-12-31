import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { PHONE_DISPLAY, PHONE_HREF, SIGNATURE, WHATSAPP_HELLO, whatsappLink } from '@/lib/contact'
import styles from './site.module.css'

export default function SiteFooter({ whatsapp = WHATSAPP_HELLO }: { whatsapp?: string }) {
  return (
    <>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.signature}>{SIGNATURE}</p>
          <ul>
            <li><Link href="/evenements">Almighty Events</Link></li>
            <li><Link href="/digital-it">Almighty Digital &amp; IT</Link></li>
            <li><Link href="/realisations">Nos réalisations</Link></li>
            <li><Link href="/demo">Tester une invitation</Link></li>
            <li><Link href="/devis">Demander un devis</Link></li>
          </ul>
          <ul>
            <li><a href={PHONE_HREF}>{PHONE_DISPLAY}</a></li>
            <li>Kinshasa, RD Congo</li>
            <li><Link href="/privacy" prefetch={false}>Confidentialité</Link></li>
          </ul>
        </div>
      </footer>
      <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener noreferrer" className={styles.whatsapp}>
        <MessageCircle size={20} aria-hidden="true" />
        WhatsApp
      </a>
    </>
  )
}
