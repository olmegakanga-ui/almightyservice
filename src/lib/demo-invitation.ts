import type { SaveTheDateConfig } from '@/lib/save-the-date/config'
import type { EventData, GuestData } from '@/types/invitation'

/** Identifiant réservé : aucune réponse de cet événement ne part vers le serveur. */
export const DEMO_EVENT_ID = 'demo'

const pad = (n: number) => String(n).padStart(2, '0')
const day = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Un samedi dans environ trois mois, pour que le compte à rebours vive toujours. */
function demoDates() {
  const wedding = new Date()
  wedding.setDate(wedding.getDate() + 90)
  wedding.setDate(wedding.getDate() + ((6 - wedding.getDay() + 7) % 7))
  const limit = new Date(wedding)
  limit.setDate(limit.getDate() - 21)
  const traditional = new Date(wedding)
  traditional.setDate(traditional.getDate() - 7)
  return { traditional: day(traditional), wedding: day(wedding), eventDate: `${day(wedding)}T19:00:00`, rsvpDeadline: `${day(limit)}T23:59:59` }
}

export function demoInvitation(name: string): { event: EventData; guest: GuestData } {
  const { eventDate, rsvpDeadline } = demoDates()
  return {
    event: {
      id: DEMO_EVENT_ID,
      presentationStyle: 'sealed',
      groomName: 'Nathan',
      brideName: 'Sarah',
      eventDate,
      rsvpDeadline,
      venueName: 'Salle des Lauriers',
      venueAddress: 'Adresse fictive, Gombe, Kinshasa',
      venueLat: -4.3033,
      venueLng: 15.3105,
      backgroundImageUrl: '/images/satin-bordeaux.webp',
      invitationText: 'ont la joie de vous convier à la célébration de leur mariage',
      heroMessage: null,
      envelopeMessage: null,
      envelopeShowCouple: true,
      showBranding: true,
      programItems: [
        { time: '14h00', description: 'Bénédiction nuptiale' },
        { time: '17h00', description: 'Cocktail de bienvenue' },
        { time: '19h00', description: 'Dîner et soirée dansante' },
      ],
      drinkOptions: [
        { categoryName: 'Avec alcool', drinks: ['Vin rouge', 'Vin blanc', 'Bière', 'Champagne'] },
        { categoryName: 'Sans alcool', drinks: ['Eau minérale', 'Jus de fruits frais', 'Soda'] },
      ],
      themeColor: '#7a1f38',
      themeColorSecondary: '#D4B483',
      musicUrl: null,
      musicVolume: 30,
      giftOptions: ['envelope', 'present'],
      sectionsOrder: ['countdown', 'card', 'rsvp', 'qrcode', 'drinks', 'guestbook', 'gift', 'dresscode', 'map'],
      dressCode: 'Tenue de soirée',
      dressColors: ['#6E1A33', '#C2A24E'],
      galleryImages: [],
    },
    guest: {
      id: 'demo',
      fullName: name,
      tableId: 'demo',
      tableName: 'Orchidée',
      side: 'FEMME',
      invitationToken: 'https://www.almightyservice.com/demo',
      rsvpStatus: 'pending',
      selectedDrinks: [],
      guestbookMessage: null,
      giftChoice: null,
    },
  }
}

const picture = (name: string) => ({ url: `/images/demo/${name}.jpg`, zoom: 100, x: 50, y: 50 })

/** Save the date fictif : des supports « votre photo ici », jamais de vrai couple. */
export function demoSaveTheDate(): SaveTheDateConfig {
  const { traditional, wedding } = demoDates()
  return {
    name1: 'Sarah',
    name2: 'Nathan',
    place: 'Kinshasa, RD Congo',
    events: [
      { date: traditional, title: 'Mariage coutumier' },
      { date: wedding, title: 'Mariage civil, bénédiction nuptiale et soirée dansante' },
    ],
    photos: { frame: picture('cadre'), print1: picture('tirage1'), print2: picture('tirage2') },
    music: { url: '', start: 0, volume: 0 },
    theme: { title: 'Élégance et romance', colors: 'Bordeaux & Noir' },
    askReply: true,
    askDays: false,
  }
}
