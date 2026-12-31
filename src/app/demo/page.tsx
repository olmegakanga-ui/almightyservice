import type { Metadata } from 'next'
import '@fontsource/pinyon-script/400.css'
import '@fontsource/bodoni-moda/600.css'
import DemoInvitation from '@/components/site/DemoInvitation'
import { SITE_URL } from '@/lib/contact'

const title = 'Tester un save the date et une invitation — Almighty Service'
const description = 'Regardez un save the date en vidéo, puis ouvrez une invitation de mariage à votre nom : sceau, papillon, réponse et QR code.'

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
