import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import ServiceStage from '@/components/home/ServiceStage'
import styles from './home.module.css'

const PHONE_DISPLAY = '0819 890 918'
const PHONE_HREF    = 'tel:+243819890918'

const TITLE       = 'Almighty Service — Événements, invitations et informatique à Kinshasa'
const DESCRIPTION = 'Invitations numériques, sites web et applications, informatique, événementiel et wedding planner à Kinshasa.'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.almightyservice.com'),
  title:        TITLE,
  description:  DESCRIPTION,
  openGraph: {
    title: TITLE, description: DESCRIPTION, url: '/', siteName: 'Almighty Service', locale: 'fr_FR', type: 'website',
    images: [{ url: '/images/partage-almighty-service.jpg', width: 1200, height: 630, alt: 'Almighty Service' }],
  },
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
      <header className={styles.header}>
        <Image src="/images/logo-almighty-service.webp" alt="Almighty Service" width={829} height={176} sizes="230px" loading="eager" className={styles.logo} />
        <Link href="/admin/login" prefetch={false} className={styles.quietLink}>Connexion</Link>
      </header>

      <main>
        <ServiceStage action={<a href={PHONE_HREF} className={styles.cta}>Appeler le {PHONE_DISPLAY}</a>}>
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
            </div>
          </div>
        </section>

        <section className={styles.hosts} aria-labelledby="hotes">
          <div className={styles.hostsInner}>
            <h2 id="hotes">Pendant ce temps, vous suivez tout</h2>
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

        <section className={styles.section} aria-labelledby="evenements">
          <h2 id="evenements">Pour vos événements</h2>
          <Duo items={EVENTS} />
        </section>

        <section className={styles.tech} aria-labelledby="informatique">
          <div className={styles.section}>
            <h2 id="informatique">Pour votre activité</h2>
            <Duo items={TECH} />
          </div>
        </section>

        <section className={styles.contact} aria-labelledby="contact">
          <Image src="/images/symbole-almighty-service.webp" alt="" width={600} height={547} sizes="170px" className={styles.seal} />
          <h2 id="contact">Parlons de votre projet</h2>
          <p>Une date à fêter, un site à créer, un ordinateur en panne : appelez-nous, nous vous dirons ce que nous pouvons faire.</p>
          <a href={PHONE_HREF} className={styles.phone}>{PHONE_DISPLAY}</a>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>Almighty Service, Kinshasa</span>
        <Link href="/privacy" prefetch={false} className={styles.quietLink}>Confidentialité</Link>
      </footer>
    </div>
  )
}
