import type { Metadata } from 'next'
import '@fontsource-variable/cormorant-garamond/wght.css'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource-variable/eb-garamond/wght.css'
import '@fontsource-variable/eb-garamond/wght-italic.css'
import '@fontsource/great-vibes/400.css'
import './globals.css'
import { LEGACY_POLYFILLS_SCRIPT } from '@/lib/legacy-polyfills'

export const metadata: Metadata = {
  title: 'AlmightyService — Invitation',
  description: 'Votre invitation électronique premium',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <head>
        <script dangerouslySetInnerHTML={{ __html: LEGACY_POLYFILLS_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}