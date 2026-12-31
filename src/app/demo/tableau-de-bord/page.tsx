import type { Metadata } from 'next'
import DemoDashboard from '@/components/site/DemoDashboard'
import { SITE_URL } from '@/lib/contact'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Le tableau de bord des mariés, en démonstration — Almighty Service',
  description: 'Réponses, boissons, livre d’or et accueil des invités : essayez l’espace des mariés avec des données fictives.',
  alternates: { canonical: '/demo/tableau-de-bord' },
}

export default function DemoDashboardPage() {
  return <DemoDashboard />
}
