import type { PresentationStyle } from '@/lib/presentation'
import type { SaveTheDateConfig } from '@/lib/save-the-date/config'

export type RsvpStatus = 'pending' | 'confirmed' | 'declined'
export type GiftChoice = 'envelope' | 'present' | null

export interface EventData {
  film?: SaveTheDateConfig | null
  coupleCutoutUrl?: string | null
  presentationStyle?:   PresentationStyle
  id:                   string
  groomName:            string
  brideName:            string
  eventDate:            string
  venueName:            string
  venueAddress:         string
  venueLat:             number
  venueLng:             number
  backgroundImageUrl:   string
  invitationText:       string
  heroMessage:          string | null
  envelopeMessage:      string | null
  envelopeShowCouple:   boolean
  programItems:         ProgramItem[]
  rsvpDeadline:         string
  drinkOptions:         DrinkCategory[]
  themeColor:           string
  themeColorSecondary:  string
  musicUrl:             string | null
  musicVolume:          number
  receptionGenres?: string[]
  receptionTitle?: string
  receptionMessage?: string
  animatedGiftsEnabled?: boolean
  preferredGift?: 'envelope' | 'present' | null
  giftOptions:          string[]
  giftPreferenceMessage?: string
  showGiftPreferenceMessage?: boolean
  showSectionNumbers?: boolean
  sectionsOrder:        string[]
  dressCode:            string | null
  dressColors:          string[]
  galleryImages:        string[]
  showBranding:         boolean
}

export interface ProgramItem {
  time:        string
  description: string
}

export interface DrinkCategory {
  categoryName: string
  drinks:       string[]
}

export interface GuestData {
  id:               string
  fullName:         string
  tableId:          string | null
  tableName:        string | null
  side:             'HOMME' | 'FEMME'
  invitationToken:  string
  rsvpStatus:       RsvpStatus
  selectedDrinks:   string[]
  guestbookMessage: string | null
  giftChoice:       GiftChoice
}
