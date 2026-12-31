import type { Metadata } from 'next'
import WeddingInvitation from '@/components/site/WeddingInvitation'
import { SITE_URL } from '@/lib/contact'
import { OLMEGA_GRACE } from '@/lib/realisations'

const title = 'L’invitation d’Olmega et Grace — Almighty Service'
const description = 'Ouvrez l’enveloppe et découvrez l’invitation numérique de leur mariage, le 14 juin 2026 à Kinshasa.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title, description,
  alternates: { canonical: OLMEGA_GRACE.href },
  openGraph: { title, description, url: OLMEGA_GRACE.href, siteName: 'Almighty Service', locale: 'fr_FR', type: 'website',
    images: [{ url: OLMEGA_GRACE.photo(1200), alt: OLMEGA_GRACE.alt }] },
}

export default function OlmegaGracePage() {
  return <WeddingInvitation />
}
