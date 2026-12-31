import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import ServiceStage from '@/components/home/ServiceStage'
import SiteFooter from '@/components/site/SiteFooter'
import SiteHeader from '@/components/site/SiteHeader'
import WeddingCard from '@/components/site/WeddingCard'
import { PHONE_DISPLAY, PHONE_E164, PHONE_HREF, SITE_URL, WHATSAPP_HELLO, whatsappLink } from '@/lib/contact'
import { SERVICES } from '@/lib/services'
import styles from './home.module.css'


const TITLE       = 'Almighty Service — Événements, invitations et informatique à Kinshasa'
const DESCRIPTION = 'Invitations numériques, sites web et applications, informatique, événementiel et wedding planner à Kinshasa.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title:        TITLE,
  description:  DESCRIPTION,
  alternates:   { canonical: '/' },
  openGraph: {
    title: TITLE, description: DESCRIPTION, url: '/', siteName: 'Almighty Service', locale: 'fr_FR', type: 'website',
    images: [{ url: '/images/partage-almighty-service.jpg', width: 1200, height: 630, alt: 'Almighty Service' }],
  },
}

const BUSINESS = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Almighty Service',
  url: SITE_URL,
  logo: `${SITE_URL}/apple-icon.png`,
  image: `${SITE_URL}/images/partage-almighty-service.jpg`,
  telephone: PHONE_E164,
  description: DESCRIPTION,
  address: { '@type': 'PostalAddress', addressLocality: 'Kinshasa', addressCountry: 'CD' },
  areaServed: 'Kinshasa',
  makesOffer: SERVICES.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.short } })),
}

const GUEST_STEPS = [
  { title: 'Il reçoit son lien',     text: 'Une invitation à son nom, envoyée sur WhatsApp.' },
  { title: 'Il ouvre l’enveloppe',   text: 'Une animation, votre photo et le programme de la journée.' },
  { title: 'Il répond',              text: 'Présence, choix des boissons, cadeau et mot aux mariés.' },
  { title: 'Il présente son QR code', text: 'À l’entrée, un scan suffit pour l’accueillir.' },
]

const HOST_FEATURES = [
  { title: 'Les réponses en direct', text: 'Vous savez qui vient, sans relancer chaque invité au téléphone.' },
  { title: 'Le plan de salle',       text: 'Chaque invité a sa table, prête avant le jour J.' },
  { title: 'Le livre d’or',          text: 'Les messages de vos proches restent réunis au même endroit.' },
  { title: 'L’équipe sur place',     text: 'Notre équipe de protocole peut accueillir vos invités à la cérémonie.' },
]

const TECH = [
  { img: 'ordinateur', title: 'Un site ou une application à votre image',
    text: 'Vous nous expliquez votre activité. Nous concevons l’outil, le mettons en ligne avec votre nom de domaine et restons disponibles ensuite.' },
  { img: 'serveurs', title: 'Une informatique qui ne vous freine plus',
    text: 'Ordinateurs, réseau, comptes et sauvegardes : nous installons, réparons et protégeons ce dont vous avez besoin pour travailler.' },
]

const EVENTS = [
  { img: 'table', title: 'Vos réceptions, de la salle au protocole',
    text: 'Mariage, anniversaire ou cérémonie d’entreprise : nous coordonnons les préparatifs et accueillons vos invités sur place.' },
  { img: 'alliances', title: 'Un wedding planner à vos côtés',
    text: 'Budget, prestataires, déroulé de la journée : vous gardez les choix, nous nous occupons du reste.' },
]

function Duo({ items }: { items: typeof TECH }) {
  return (
    <div className={styles.duo}>
      {items.map(item => (
        <div key={item.img}>
          <Image src={`/images/services/${item.img}.webp`} alt="" width={800} height={680} sizes="(max-width: 720px) 90vw, 520px" />
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </div>
      ))}
    </div>
  )
}

export default function Home() {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BUSINESS) }} />

      <main>
        <ServiceStage action={
          <div className={styles.ctas}>
            <Link href="/devis" className={styles.cta}>Demander un devis</Link>
            <Link href="/demo" className={styles.ctaQuiet}>Tester une invitation</Link>
          </div>
        }>
          <div className={styles.heroText}>
            <h1><span>De l’invitation au jour J,</span> <span>du site web au réseau</span></h1>
            <p>Une seule équipe à Kinshasa pour vos événements et votre informatique.</p>
          </div>
        </ServiceStage>

        <section className={styles.section} aria-labelledby="invite">
          <div className={styles.lead}>
            <Image src="/images/services/telephone.webp" alt="" width={800} height={680} sizes="(max-width: 720px) 90vw, 460px" />
            <div>
              <h2 id="invite">Votre invitation, vue par un invité</h2>
              <ol className={styles.steps}>
                {GUEST_STEPS.map(step => (
                  <li key={step.title}>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
              <Link href="/demo" className={styles.cta}>Tester une invitation à votre nom</Link>
            </div>
          </div>
        </section>

        <section className={styles.hosts} aria-labelledby="hotes">
          <div className={styles.hostsInner}>
            <div>
              <h2 id="hotes">Pendant ce temps, vous suivez tout</h2>
              <Link href="/demo/tableau-de-bord" className={`${styles.linkLight} ${styles.more}`}>Essayer le tableau de bord</Link>
            </div>
            <dl>
              {HOST_FEATURES.map(feature => (
                <div key={feature.title}>
                  <dt>{feature.title}</dt>
                  <dd>{feature.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={styles.section} aria-label="Réalisation"><WeddingCard /></section>

        <section className={styles.tech} aria-labelledby="evenements"><div className={styles.section}>
          <h2 id="evenements">Pour vos événements</h2>
          <Duo items={EVENTS} />
          <Link href="/evenements" className={`${styles.ctaQuiet} ${styles.more}`}>Découvrir Almighty Events</Link>
        </div></section>

        <section aria-labelledby="informatique">
          <div className={styles.section}>
            <h2 id="informatique">Pour votre activité</h2>
            <Duo items={TECH} />
            <Link href="/digital-it" className={`${styles.ctaQuiet} ${styles.more}`}>Découvrir Almighty Digital &amp; IT</Link>
          </div>
        </section>

        <section id="contact" className={styles.contact} aria-labelledby="contact-titre">
          <Image src="/images/symbole-almighty-service.webp" alt="" width={600} height={547} sizes="170px" className={styles.seal} />
          <h2 id="contact-titre">Parlons de votre projet</h2>
          <p>Une date à fêter, un site à créer, un ordinateur en panne : appelez-nous, nous vous dirons ce que nous pouvons faire.</p>
          <a href={PHONE_HREF} className={styles.phone}>{PHONE_DISPLAY}</a>
          <div className={styles.ctas}>
            <a href={whatsappLink(WHATSAPP_HELLO)} target="_blank" rel="noopener noreferrer" className={styles.cta}>Écrire sur WhatsApp</a>
            <Link href="/devis" className={styles.ctaQuiet}>Demander un devis</Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
