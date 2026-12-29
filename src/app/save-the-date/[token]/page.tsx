import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import '@fontsource/pinyon-script/400.css'
import '@fontsource/bodoni-moda/600.css'
import { requireEventAccess } from '@/lib/access'
import { bothDates } from '@/lib/save-the-date/config'
import { loadSaveTheDate } from '@/lib/save-the-date/load'
import SaveTheDate from '@/components/save-the-date/SaveTheDate'

interface Props { params: Promise<{ token: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params
  const data = await loadSaveTheDate(token)
  const robots = { index: false, follow: false }
  if (!data?.enabled) return { title: 'Save the date', robots }

  const { config } = data
  const title = `${config.name1} & ${config.name2} — Save the date`
  const description = [bothDates(config), config.place].filter(Boolean).join(', ') + (config.askReply ? '. Serez-vous des nôtres ?' : '. Réservez la date !')
  // Aperçu du lien dans WhatsApp : la photo du cadre
  const url = config.photos.frame.url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?:[^/]*,[^/]*\/)?/, '$1w_1200,h_630,c_fill,g_faces,q_auto,f_jpg/')
  const images = url ? [{ url, width: 1200, height: 630, alt: title }] : []
  return {
    title, description, robots,
    openGraph: { title, description, images, type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

export default async function SaveTheDatePage({ params }: Props) {
  const { token } = await params
  const data = await loadSaveTheDate(token)
  if (!data) notFound()

  // Avant la mise en ligne, seuls le superadmin et les mariés connectés voient la page.
  if (!data.enabled) {
    const { denied } = await requireEventAccess(data.eventId, ['save_the_date'])
    if (denied) notFound()
  }

  return <SaveTheDate token={token} config={data.config} preview={!data.enabled} />
}
