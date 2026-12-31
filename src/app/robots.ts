import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/contact'

// Les invitations et save the date ne sont pas bloqués ici : ils portent une
// consigne « noindex », que le moteur doit pouvoir lire.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
