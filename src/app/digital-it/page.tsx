import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import SiteFooter from '@/components/site/SiteFooter'
import SiteHeader from '@/components/site/SiteHeader'
import { SITE_URL } from '@/lib/contact'
import home from '../home.module.css'
import styles from '@/components/site/site.module.css'

const title = 'Sites web, applications et informatique à Kinshasa — Almighty Digital & IT'
const description = 'Création de sites internet et d’applications, installation, maintenance, réseaux et sécurité informatique à Kinshasa.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title, description,
  alternates: { canonical: '/digital-it' },
  openGraph: { title, description, url: '/digital-it', siteName: 'Almighty Service', locale: 'fr_FR', type: 'website',
    images: [{ url: '/images/partage-almighty-service.jpg', width: 1200, height: 630, alt: 'Almighty Service' }] },
}

const METHOD = [
  { title: 'Vous expliquez',   text: 'Votre activité, ce qui vous fait perdre du temps, ce que vous voulez obtenir.' },
  { title: 'Nous proposons',   text: 'Une solution et un devis, avant de commencer.' },
  { title: 'Vous voyez',       text: 'Vous essayez le résultat et demandez vos corrections avant la mise en service.' },
  { title: 'Nous suivons',     text: 'Nous restons joignables pour les pannes, les questions et les évolutions.' },
]

export default function DigitalPage() {
  return (
    <div className={home.page}>
      <SiteHeader />
      <main>
        <section className={styles.hero}>
          <div>
            <h1><span className={styles.pole}>Almighty Digital &amp; IT</span> Votre site, vos outils, votre réseau</h1>
            <p>Nous créons ce qui vous manque et réparons ce qui vous bloque, pour les entreprises et les particuliers de Kinshasa.</p>
            <div className={home.ctas}>
              <Link href="/devis?service=numerique" className={home.cta}>Demander un devis</Link>
              <Link href="/devis?service=informatique" className={home.ctaQuiet}>Signaler une panne</Link>
            </div>
          </div>
          <Image src="/images/services/ordinateur.webp" alt="" width={800} height={680} sizes="(max-width: 900px) 90vw, 500px" loading="eager" />
        </section>

        <section className={home.tech} aria-labelledby="digital">
          <div className={home.section}>
            <h2 id="digital">Créer vos outils numériques</h2>
            <ul className={styles.offers}>
              <li><h3>Site internet</h3><p>Un site clair, rapide sur téléphone, avec votre nom de domaine.</p></li>
              <li><h3>Application sur mesure</h3><p>Un outil construit autour de votre façon de travailler, utilisable depuis un navigateur.</p></li>
              <li><h3>Fin des fichiers éparpillés</h3><p>Vos classeurs Excel, listes et formulaires papier réunis au même endroit.</p></li>
              <li><h3>Mise en ligne et suivi</h3><p>Hébergement, corrections et nouvelles fonctions quand vos besoins changent.</p></li>
            </ul>
          </div>
        </section>

        <section className={home.section} aria-labelledby="it">
          <div className={`${styles.pair} ${styles.reverse}`}>
            <Image src="/images/services/serveurs.webp" alt="" width={800} height={680} sizes="(max-width: 900px) 90vw, 420px" />
            <div>
              <h2 id="it">Garder votre informatique en marche</h2>
              <ul className={styles.offers} style={{ display: 'block' }}>
                <li><h3>Installation et maintenance</h3><p>Ordinateurs, imprimantes, logiciels et comptes, prêts à l’emploi.</p></li>
                <li><h3>Réseaux</h3><p>Wi-Fi et câblage pour que chaque poste reste connecté.</p></li>
                <li><h3>Sécurité</h3><p>Mises à jour, accès, antivirus et sauvegardes pour protéger votre travail.</p></li>
              </ul>
              <Link href="/devis?service=informatique" className={home.cta}>Décrire mon besoin</Link>
            </div>
          </div>
        </section>

        <section className={styles.dark} aria-labelledby="preuve">
          <div className={home.section}>
            <h2 id="preuve">Essayez une application que nous avons créée</h2>
            <p>Notre plateforme d’invitations gère les réponses, le plan de salle et l’accueil des invités par QR code. Vous pouvez l’essayer tout de suite, avec des données fictives.</p>
            <Link href="/demo/tableau-de-bord" className={styles.light}>Ouvrir le tableau de bord d’essai</Link>
          </div>
        </section>

        <section className={home.section} aria-labelledby="methode">
          <h2 id="methode">Comment se passe un projet</h2>
          <ol className={`${home.steps} ${home.stepsFour}`}>
            {METHOD.map(step => (
              <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
            ))}
          </ol>
        </section>
      </main>
      <SiteFooter whatsapp="Bonjour Almighty Service, j’ai un besoin informatique ou un projet numérique." />
    </div>
  )
}
