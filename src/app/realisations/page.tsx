import type { Metadata } from 'next'
import Link from 'next/link'
import SiteFooter from '@/components/site/SiteFooter'
import SiteHeader from '@/components/site/SiteHeader'
import WeddingCard from '@/components/site/WeddingCard'
import { SITE_URL } from '@/lib/contact'
import home from '../home.module.css'
import styles from '@/components/site/site.module.css'

const title = 'Nos réalisations — Almighty Service, Kinshasa'
const description = 'Mariages, invitations numériques et applications réalisés par Almighty Service à Kinshasa.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title, description,
  alternates: { canonical: '/realisations' },
  openGraph: { title, description, url: '/realisations', siteName: 'Almighty Service', locale: 'fr_FR', type: 'website',
    images: [{ url: '/images/partage-almighty-service.jpg', width: 1200, height: 630, alt: 'Almighty Service' }] },
}

export default function WorkPage() {
  return (
    <div className={home.page}>
      <SiteHeader />
      <main>
        <section className={styles.workHead}>
          <h1>Nos réalisations</h1>
        </section>
        <section className={styles.workFirst} aria-label="Mariage"><WeddingCard /></section>
        <section className={styles.dark} aria-labelledby="plateforme">
          <div className={home.section}>
            <h2 id="plateforme">La plateforme derrière l’invitation</h2>
            <p>Nous l’avons conçue nous-mêmes : invitations animées, réponses, boissons, plan de salle, QR codes et accueil des invités.</p>
            <div className={home.ctas}>
              <Link href="/demo" className={styles.light}>Tester une invitation</Link>
              <Link href="/demo/tableau-de-bord" className={home.linkLight}>Voir le tableau de bord</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
