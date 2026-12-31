import Image from 'next/image'
import Link from 'next/link'
import styles from '@/app/home.module.css'

export default function SiteHeader() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logoLink}>
        <Image src="/images/logo-almighty-service.webp" alt="Almighty Service, accueil" width={829} height={176} sizes="230px" loading="eager" className={styles.logo} />
      </Link>
      <Link href="/admin/login" prefetch={false} className={styles.quietLink}>Connexion</Link>
    </header>
  )
}
