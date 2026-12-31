import type { Metadata } from 'next'
import QuoteForm from '@/components/site/QuoteForm'
import SiteFooter from '@/components/site/SiteFooter'
import SiteHeader from '@/components/site/SiteHeader'
import { SITE_URL } from '@/lib/contact'
import styles from '../home.module.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Demander un devis — Almighty Service, Kinshasa',
  description: 'Invitations numériques, site web, informatique, événementiel ou wedding planner : décrivez votre projet, nous vous répondons.',
  alternates: { canonical: '/devis' },
}

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  const { service } = await searchParams
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main><QuoteForm initial={typeof service === 'string' ? service : undefined} /></main>
      <SiteFooter />
    </div>
  )
}
