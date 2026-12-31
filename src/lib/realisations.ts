import type { EventData, GuestData } from '@/types/invitation'
import { DEMO_EVENT_ID } from '@/lib/demo-invitation'

// Uniquement des événements réels, publiés avec l'accord des personnes. Les
// photos restent sur Cloudinary : ce dépôt est public.
const PHOTO = 'https://res.cloudinary.com/dvgunmntx/image/upload'
const COUPLE = 'v1786191672/almightyservice/events/no1e0xlgeihkhufjol8c.jpg'

export const OLMEGA_GRACE = {
  href:  '/realisations/olmega-et-grace',
  title: 'Olmega et Grace',
  date:  '14 juin 2026',
  place: 'Atlantic, salle polyvalente, Kinshasa',
  alt:   'Grace et Olmega, assis côte à côte en tenue noire',
  photo: (width: number) => `${PHOTO}/c_limit,w_${width},q_auto,f_auto/${COUPLE}`,
}

/** L'invitation d'origine, sans invité : rien n'est lu ni écrit dans la base. */
export const olmegaGraceEvent: EventData = {
  id: DEMO_EVENT_ID,
  presentationStyle: 'sealed',
  groomName: 'Olmega',
  brideName: 'Grace',
  eventDate: '2026-06-14T19:00:00',
  venueName: 'Atlantic, salle polyvalente',
  venueAddress: '14ᵉ rue, route des Poids-Lourds, Kinshasa',
  venueLat: -4.3626874,
  venueLng: 15.3510463,
  backgroundImageUrl: OLMEGA_GRACE.photo(1920),
  invitationText: 'Le couple Kanga a l’immense joie et l’honneur de vous convier aux festivités de leur mariage religieux',
  heroMessage: 'Nous avons l’immense plaisir de vous convier à la célébration de notre mariage.',
  envelopeMessage: null,
  envelopeShowCouple: true,
  showBranding: true,
  programItems: [
    { time: '09h00', description: 'Mariage civil' },
    { time: '10h00', description: 'Bénédiction nuptiale' },
    { time: '19h00', description: 'Accueil des mariés' },
    { time: '21h00', description: 'Début de la soirée dansante' },
  ],
  rsvpDeadline: '2026-06-10T23:59:59',
  drinkOptions: [],
  themeColor: '#D4AF7F',
  themeColorSecondary: '#D4AF7F',
  musicUrl: null,
  musicVolume: 30,
  giftOptions: [],
  sectionsOrder: ['card', 'map', 'dresscode'],
  dressCode: 'Chic décontracté',
  dressColors: ['#79bd14', '#c96e6e'],
  galleryImages: [],
}

export const visitorGuest: GuestData = {
  id: 'demo', fullName: 'Cher visiteur', tableId: null, tableName: null, side: 'HOMME', invitationToken: 'demo',
  rsvpStatus: 'pending', selectedDrinks: [], guestbookMessage: null, giftChoice: null,
}
