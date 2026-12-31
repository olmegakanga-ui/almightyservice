import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/contact'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/evenements', '/digital-it', '/realisations', '/realisations/olmega-et-grace', '/demo', '/demo/tableau-de-bord', '/devis', '/privacy'].map(path => ({ url: SITE_URL + path }))
}
