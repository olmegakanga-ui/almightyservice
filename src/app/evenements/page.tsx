import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import SiteFooter from '@/components/site/SiteFooter'
import SiteHeader from '@/components/site/SiteHeader'
import { SITE_URL } from '@/lib/contact'
import home from '../home.module.css'
import styles from '@/components/site/site.module.css'

const title = 'Mariages, événements et invitations numériques à Kinshasa — Almighty Events'
const description = 'Invitations numériques, save the date, wedding planner, organisation et protocole : Almighty Events prépare votre événement à Kinshasa et accueille vos invités.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title, description,
  alternates: { canonical: '/evenements' },
  openGraph: { title, description, url: '/evenements', siteName: 'Almighty Service', locale: 'fr_FR', type: 'website',
    images: [{ url: '/images/partage-almighty-service.jpg', width: 1200, height: 630, alt: 'Almighty Service' }] },
}

const JOURNEY = [
  { title: 'Le save the date',        text: 'Un seul lien pour annoncer la date et commencer la liste des invités.' },
  { title: 'L’invitation personnelle', text: 'Chaque invité reçoit la sienne sur WhatsApp, avec son nom et l’ouverture que vous avez choisie.' },
  { title: 'Les réponses',            text: 'Présence, boissons, cadeau et mot aux mariés arrivent dans votre tableau de bord.' },
  { title: 'Le plan de salle',        text: 'Vous placez vos invités. Chacun retrouve sa table sur son invitation.' },
  { title: 'Le jour J',               text: 'Le protocole scanne le QR code à l’entrée et guide l’invité vers sa table.' },
  { title: 'Le livre d’or',           text: 'Après la fête, les messages de vos proches vous restent.' },
]

export default function EventsPage() {
  return (
    <div className={home.page}>
      <SiteHeader />
      <main>
        <section className={styles.hero}>
          <div>
            <h1><span className={styles.pole}>Almighty Events</span> Nous préparons, vous accueillez</h1>
            <p>Invitations, organisation, équipe sur place : votre mariage ou votre réception à Kinshasa, suivi par une seule équipe.</p>
            <div className={home.ctas}>
              <Link href="/devis?service=evenementiel" className={home.cta}>Demander un devis</Link>
              <Link href="/demo" className={home.ctaQuiet}>Tester une invitation</Link>
            </div>
          </div>
          <Image src="/images/services/table.webp" alt="" width={800} height={680} sizes="(max-width: 900px) 90vw, 500px" loading="eager" />
        </section>

        <section className={styles.dark} aria-labelledby="parcours">
          <div className={home.section}>
            <h2 id="parcours">L’invitation qui travaille jusqu’au jour J</h2>
            <ol className={`${home.steps} ${home.stepsDark}`}>
              {JOURNEY.map(step => (
                <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
              ))}
            </ol>
            <div className={`${home.ctas} ${home.ctasSpaced}`}>
              <Link href="/demo" className={styles.light}>Ouvrir une invitation d’essai</Link>
              <Link href="/demo/tableau-de-bord" className={home.linkLight}>Voir le tableau de bord des mariés</Link>
            </div>
          </div>
        </section>

        <section className={home.section} aria-labelledby="wedding">
          <div className={styles.pair}>
            <Image src="/images/services/alliances.webp" alt="" width={800} height={680} sizes="(max-width: 900px) 90vw, 420px" />
            <div>
              <h2 id="wedding">Un wedding planner à vos côtés</h2>
              <ul className={styles.offers} style={{ display: 'block' }}>
                <li><h3>Avant</h3><p>Nous posons avec vous le budget, le lieu, les prestataires et le calendrier.</p></li>
                <li><h3>Pendant</h3><p>Nous coordonnons la journée pour que vous n’ayez rien à surveiller.</p></li>
                <li><h3>À vos couleurs</h3><p>Le thème choisi se retrouve du save the date à la salle.</p></li>
              </ul>
              <Link href="/devis?service=wedding" className={home.cta}>Parler de notre mariage</Link>
            </div>
          </div>
        </section>

        <section className={home.tech} aria-labelledby="reception">
          <div className={home.section}>
            <h2 id="reception">Pour toute autre réception</h2>
            <ul className={styles.offers}>
              <li><h3>Organisation</h3><p>Anniversaire, dîner, cérémonie d’entreprise : un interlocuteur suit les préparatifs avec vous.</p></li>
              <li><h3>Protocole et accueil</h3><p>Une équipe reçoit vos invités, vérifie les invitations et les accompagne à leur place.</p></li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter whatsapp="Bonjour Almighty Service, je prépare un événement et j’aimerais en parler avec vous." />
    </div>
  )
}
