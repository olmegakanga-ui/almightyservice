import Link from 'next/link'
import { OLMEGA_GRACE as wedding } from '@/lib/realisations'
import home from '@/app/home.module.css'
import styles from './site.module.css'

/** Le mariage du fondateur : dit clairement, pour ne pas passer pour un avis de client. */
export default function WeddingCard({ heading: Heading = 'h2' }: { heading?: 'h1' | 'h2' }) {
  return (
    <div className={styles.story}>
      {/* eslint-disable-next-line @next/next/no-img-element -- photo déjà redimensionnée par Cloudinary */}
      <img
        src={wedding.photo(900)}
        srcSet={[480, 900, 1400].map(w => `${wedding.photo(w)} ${w}w`).join(', ')}
        sizes="(max-width: 900px) 100vw, 720px"
        width={1920} height={1080} alt={wedding.alt} loading={Heading === 'h1' ? 'eager' : 'lazy'}
      />
      <div>
        <Heading>Le mariage d’{wedding.title}</Heading>
        <p className={styles.when}>{wedding.date}, {wedding.place}</p>
        <p>Olmega dirige Almighty Service. Pour son propre mariage, l’invitation réunissait la photo du couple, le programme de la journée, le code vestimentaire et l’itinéraire vers la salle.</p>
        <Link href={wedding.href} className={home.cta}>Ouvrir leur invitation</Link>
      </div>
    </div>
  )
}
