import { cache } from 'react'
import { cleanGenres } from '@/lib/reception'
/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/lib/supabase/server'
import { DrinkCategory, ProgramItem } from '@/types/database.types'

export interface FullInvitationData {
  coupleCutoutUrl: string | null
  presentationStyle:   'classic' | 'floral' | 'animated'
  eventId:             string
  groomName:           string
  brideName:           string
  eventDate:           string
  venueName:           string
  venueAddress:        string
  venueLat:            number
  venueLng:            number
  backgroundImageUrl:  string
  invitationText:      string
  heroMessage:         string | null
  envelopeMessage:     string | null
  envelopeShowCouple:  boolean
  showBranding:        boolean
  programItems:        ProgramItem[]
  rsvpDeadline:        string
  drinkOptions:        DrinkCategory[]
  themeColor:          string
  themeColorSecondary: string
  musicUrl:            string | null
  musicVolume:         number
  receptionGenres?: string[]
  receptionTitle?: string
  receptionMessage?: string
  animatedGiftsEnabled?: boolean
  preferredGift?: 'envelope' | 'present' | null
  giftOptions:         string[]
  giftPreferenceMessage?: string
  showGiftPreferenceMessage?: boolean
  showSectionNumbers?: boolean
  sectionsOrder:       string[]
  dressCode:           string | null
  dressColors:         string[]
  galleryImages:       string[]
  guestId:             string
  guestFullName:       string
  guestSide:           'HOMME' | 'FEMME'
  guestTableName:      string | null
  guestTableId:        string | null
  invitationToken:     string
  isCouple:            boolean
  rsvpStatus:          'pending' | 'confirmed' | 'declined'
  selectedDrinks:      string[]
  guestbookMessage:    string | null
  giftChoice:          'envelope' | 'present' | null
}

const DEFAULT_SECTIONS = ['countdown','card','rsvp','qrcode','drinks','guestbook','gift','map','dresscode','gallery']

/**
 * Résout la liste des sections à afficher.
 * Un tableau vide est une configuration volontaire (toutes les sections
 * optionnelles désactivées) et doit être respecté — seul un champ absent
 * ou non initialisé déclenche le repli sur la liste complète.
 */
function resolveSections(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw as string[]
  return DEFAULT_SECTIONS
}

async function loadInvitation(
  token: string
): Promise<FullInvitationData | null> {
  const supabase = await createClient()
  const db       = supabase as any

  const timeout = AbortSignal.timeout(10000)
  const { data: guest, error: guestError } = await db
    .from('guests')
    .select('*')
    .eq('invitation_token', token)
    .abortSignal(timeout)
    .maybeSingle()

  if (guestError) throw new Error('Lecture de l’invitation impossible')
  if (!guest) return null

  const { data: event, error: eventError } = await db
    .from('events')
    .select('*')
    .eq('id', guest.event_id)
    .eq('status', 'active')
    .abortSignal(timeout)
    .maybeSingle()

  if (eventError) throw new Error('Lecture du mariage impossible')
  if (!event) return null

  const [table, rsvpResult, drinksResult, guestbookResult, giftResult] = await Promise.all([
    guest.table_id
      ? db.from('guest_tables').select('name').eq('id', guest.table_id).abortSignal(timeout).maybeSingle()
      : null,
    db.from('rsvp_responses').select('status').eq('guest_id', guest.id).abortSignal(timeout).maybeSingle(),
    db.from('drink_selections').select('drink_name').eq('guest_id', guest.id).abortSignal(timeout),
    db.from('guestbook_entries').select('message').eq('guest_id', guest.id).abortSignal(timeout).maybeSingle(),
    db.from('gift_choices').select('gift_type').eq('guest_id', guest.id).abortSignal(timeout).maybeSingle(),
  ])
  const tableName = table?.data?.name ?? null
  const { data: rsvp } = rsvpResult
  const { data: drinks } = drinksResult
  const { data: guestbook } = guestbookResult
  const { data: gift } = giftResult

  const rawDrinks = event.drink_options_json
  const drinkOptions: DrinkCategory[] = Array.isArray(rawDrinks)
    ? rawDrinks.map((cat: any) => ({
        categoryName: cat.categoryName ?? cat.category ?? 'Boissons',
        drinks:       Array.isArray(cat.drinks) ? cat.drinks : [],
      }))
    : []

  return {
    presentationStyle: event.presentation_style === 'animated' ? 'animated' : event.presentation_style === 'floral' ? 'floral' : 'classic',
    coupleCutoutUrl: event.couple_cutout_url ?? null,
    eventId:             event.id,
    groomName:           event.groom_name,
    brideName:           event.bride_name,
    eventDate:           event.event_date,
    venueName:           event.venue_name,
    venueAddress:        event.venue_address,
    venueLat:            Number(event.venue_lat),
    venueLng:            Number(event.venue_lng),
    backgroundImageUrl:  event.background_image_url,
    invitationText:      event.invitation_text ?? '',
    heroMessage:         event.hero_message || null,
    envelopeMessage:     event.envelope_message || null,
    envelopeShowCouple:  event.envelope_show_couple ?? true,
    showBranding:        event.show_branding ?? true,
    programItems:        Array.isArray(event.program_json) ? event.program_json : [],
    rsvpDeadline:        event.rsvp_deadline,
    drinkOptions,
    themeColor:          event.theme_color_primary   ?? '#C9A96E',
    themeColorSecondary: event.theme_color_secondary ?? '#D4B483',
    musicUrl:            event.music_url             ?? null,
    musicVolume:         event.music_volume          ?? 30,
    receptionGenres: cleanGenres(event.reception_genres),
    receptionTitle: event.reception_title?.trim(),
    receptionMessage: event.reception_message?.trim(),
    animatedGiftsEnabled: event.invitation_gift_note != null,
    preferredGift: event.preferred_gift ?? null,
    giftOptions:         Array.isArray(event.gift_options) ? event.gift_options : ['envelope','present'],
    giftPreferenceMessage: event.invitation_gift_note ?? event.gift_preference_message ?? undefined,
    showGiftPreferenceMessage: event.invitation_gift_note != null ? !!event.invitation_gift_note.trim() : Array.isArray(event.gift_message_channels) && event.gift_message_channels.includes('DIGITAL_INVITATION'),
    showSectionNumbers: event.show_section_numbers ?? true,
    sectionsOrder:       resolveSections(event.sections_order),
    dressCode:           event.dress_code ?? null,
    dressColors:         Array.isArray(event.dress_colors) ? event.dress_colors : [],
    galleryImages:       Array.isArray(event.gallery_images) ? event.gallery_images : [],
    guestId:             guest.id,
    guestFullName:       guest.full_name,
    guestSide:           guest.side,
    guestTableName:      tableName,
    guestTableId:        guest.table_id,
    invitationToken:     guest.invitation_token,
    isCouple:            guest.is_couple,
    rsvpStatus:          (rsvp?.status ?? 'pending') as 'pending' | 'confirmed' | 'declined',
    selectedDrinks:      drinks?.map((d: { drink_name: string }) => d.drink_name) ?? [],
    guestbookMessage:    guestbook?.message ?? null,
    giftChoice:          (gift?.gift_type ?? null) as 'envelope' | 'present' | null,
  }
}

// Reuse the lookup for metadata and the page only within this request.
export const getInvitationByToken = cache(loadInvitation)
