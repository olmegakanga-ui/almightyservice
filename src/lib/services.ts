// Les cinq services, dans l'ordre où ils sont posés sur le plateau 3D.
export const SERVICES = [
  { id: 'invitations', name: 'Invitations numériques', short: 'Save the date et invitation animée, réponses en direct, accueil par QR code.' },
  { id: 'numerique',   name: 'Services numériques',    short: 'Votre site web ou votre application, conçu, mis en ligne et suivi.' },
  { id: 'informatique',name: 'Informatique',           short: 'Installation, dépannage et sécurité de vos ordinateurs et de votre réseau.' },
  { id: 'evenementiel',name: 'Événementiel',           short: 'Vos cérémonies et réceptions organisées, avec une équipe de protocole sur place.' },
  { id: 'wedding',     name: 'Wedding planner',        short: 'Votre mariage préparé avec vous, de la première idée au dernier invité.' },
] as const

export const STAGE_DIR = '/films/plateau-services-v1'
/** Images par tour complet : 16 entre deux services. */
export const STAGE_FRAMES = 80
export const FRAMES_PER_SERVICE = STAGE_FRAMES / SERVICES.length
