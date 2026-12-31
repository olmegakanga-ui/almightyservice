import type { EventData, GuestData } from '@/types/invitation'

/** Identifiant réservé : aucune réponse de cet événement ne part vers le serveur. */
export const DEMO_EVENT_ID = 'demo'

export const DEMO_STYLES = [
  { id: 'sealed',  name: 'Le sceau et le papillon' },
  { id: 'classic', name: 'L’enveloppe dorée' },
  { id: 'floral',  name: 'Les roses' },
] as const
export type DemoStyle = typeof DEMO_STYLES[number]['id']

const pad = (n: number) => String(n).padStart(2, '0')
const day = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Un samedi dans environ trois mois, pour que le compte à rebours vive toujours. */
function demoDates() {
  const wedding = new Date()
  wedding.setDate(wedding.getDate() + 90)
  wedding.setDate(wedding.getDate() + ((6 - wedding.getDay() + 7) % 7))
  const limit = new Date(wedding)
  limit.setDate(limit.getDate() - 21)
  return { eventDate: `${day(wedding)}T19:00:00`, rsvpDeadline: `${day(limit)}T23:59:59` }
}

export function demoInvitation(name: string, style: DemoStyle): { event: EventData; guest: GuestData } {
  return {
    event: {
      id: DEMO_EVENT_ID,
      presentationStyle: style,
      groomName: 'Nathan',
      brideName: 'Sarah',
      ...demoDates(),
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
      themeColor: style === 'classic' ? '#C9A96E' : '#7a1f38',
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
