import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import styles from './home.module.css'

const PHONE_DISPLAY = '0819 890 918'
const PHONE_HREF    = 'tel:+243819890918'

export const metadata: Metadata = {
  title:       'Almighty Service — Invitations numériques de mariage à Kinshasa',
  description: 'Invitations numériques personnalisées, confirmations de présence et accueil des invités par QR code pour vos mariages et événements.',
}

const GUEST_STEPS = [
  { title: 'Il reçoit son lien',     text: 'Une invitation à son nom, envoyée sur WhatsApp.' },
  { title: 'Il ouvre l’enveloppe',   text: 'Une animation, votre photo et le programme de la journée.' },
  { title: 'Il répond',              text: 'Présence, choix des boissons, cadeau et mot aux mariés.' },
  { title: 'Il présente son QR code', text: 'À l’entrée, un scan suffit pour l’accueillir.' },
]

const HOST_FEATURES = [
  { title: 'Les réponses en direct', text: 'Vous savez qui vient, sans relancer chaque invité au téléphone.' },
  { title: 'Le plan de salle',       text: 'Chaque invité a sa table, prête avant le jour J.' },
  { title: 'Le livre d’or',          text: 'Les messages de vos proches restent réunis au même endroit.' },
  { title: 'L’équipe sur place',     text: 'Notre équipe de protocole peut accueillir vos invités à la cérémonie.' },
]

export default function Home() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.brand}>Almighty Service</span>
        <Link href="/admin/login" prefetch={false} className={styles.quietLink}>Connexion</Link>
      </header>

      <main>
        <section className={styles.hero}>
          <Image
            src="/images/invitation-corner-ivory.webp"
            alt=""
            width={640}
            height={640}
            sizes="(max-width: 720px) 62vw, 480px"
            loading="eager"
            className={styles.flowers}
          />
          <div className={styles.heroText}>
            <h1>L’invitation que vos invités n’oublieront pas</h1>
            <p>
              Almighty Service crée l’invitation numérique de votre mariage, recueille
              les réponses et prépare l’accueil de vos invités.
            </p>
            <a href={PHONE_HREF} className={styles.cta}>Appeler le {PHONE_DISPLAY}</a>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="invite">
          <h2 id="invite">Ce que vit votre invité</h2>
          <ol className={styles.steps}>
            {GUEST_STEPS.map(step => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.hosts} aria-labelledby="hotes">
          <div className={styles.hostsInner}>
            <h2 id="hotes">Ce que nous gérons pour vous</h2>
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

        <section className={styles.contact} aria-labelledby="contact">
          <Image src="/images/gold-ring-wax-seal.webp" alt="" width={384} height={384} sizes="120px" className={styles.seal} />
          <h2 id="contact">Parlons de votre date</h2>
          <p>Dites-nous le jour, le lieu et le nombre d’invités. Nous vous montrons ce que nous pouvons créer.</p>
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
