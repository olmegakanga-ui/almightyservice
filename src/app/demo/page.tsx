import type { Metadata } from 'next'
import DemoInvitation from '@/components/site/DemoInvitation'
import { SITE_URL } from '@/lib/contact'

const title = 'Tester une invitation numérique — Almighty Service'
const description = 'Ouvrez une invitation de mariage à votre nom : enveloppe animée, réponse, choix des boissons et QR code.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title, description,
  alternates: { canonical: '/demo' },
  openGraph: { title, description, url: '/demo', siteName: 'Almighty Service', locale: 'fr_FR', type: 'website',
    images: [{ url: '/images/partage-almighty-service.jpg', width: 1200, height: 630, alt: 'Almighty Service' }] },
}

export default function DemoPage() {
  return <DemoInvitation />
}
