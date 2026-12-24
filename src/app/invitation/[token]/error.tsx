'use client'

export default function InvitationError() {
  return (
    <main role="alert" style={{ padding: '15vh 24px', textAlign: 'center', fontFamily: 'system-ui', lineHeight: 1.7 }}>
      <h1>Impossible de charger l’invitation</h1>
      <p>Vérifiez votre connexion puis réessayez. Si le problème persiste, copiez le lien dans Safari ou Chrome.</p>
      <a href="?simple=1" style={{ display: 'inline-block', padding: 14, textDecoration: 'underline' }}>Ouvrir la version légère</a>
      <a href="?simple=0" style={{ display: 'inline-block', padding: 14, textDecoration: 'underline' }}>Réessayer</a>
    </main>
  )
}
