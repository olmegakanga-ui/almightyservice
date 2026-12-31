import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/contact'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/evenements', '/digital-it', '/demo', '/demo/tableau-de-bord', '/devis', '/privacy'].map(path => ({ url: SITE_URL + path }))
}
