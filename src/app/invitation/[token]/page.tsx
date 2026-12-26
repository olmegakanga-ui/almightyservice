import { parseEventDate } from '@/lib/date-utils'
import InvitationError from './error'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getInvitationByToken } from '@/lib/invitation'
import InvitationWrapper from '@/components/invitation/InvitationWrapper'
import { EventData, GuestData } from '@/types/invitation'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>
}): Promise<Metadata> {
  const { token } = await params
  const data      = await getInvitationByToken(token).catch(() => null)

  if (!data) return { title: 'Invitation' }

  const title       = `${data.groomName} & ${data.brideName} — Invitation`
  const description = `Vous êtes cordialement invité(e) au mariage de ${data.groomName} & ${data.brideName}`
  const image       = data.backgroundImageUrl

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      type:   'website',
    },
    twitter: {
      card:        'summary_large_image',
      title,
      description,
      images:      [image],
    },
  }
}

export default async function InvitationPage({
  params, searchParams,
}: {
  searchParams: Promise<{ simple?: string; direct?: string }>
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const data      = await getInvitationByToken(token).catch(() => undefined)
  if (data === undefined) return <InvitationError />

  if (!data) notFound()

  // A plain server-rendered view remains usable if scripts or media fail.
  const options = await searchParams
  const date = parseEventDate(data.eventDate)
  const summary = (
      <div lang="fr" style={{ padding: '48px 24px', minHeight: '100vh', color: '#fff8ec', background: '#181510', fontFamily: 'system-ui', lineHeight: 1.65, overflowWrap: 'anywhere' }}>
        <article style={{ maxWidth: 560, margin: 'auto' }}>
          <p style={{ color: '#efcc91', letterSpacing: 3 }}>INVITATION</p>
          <h1 style={{ fontSize: 32, fontFamily: 'Georgia,serif', margin: '12px 0 24px' }}>{data.groomName} &amp; {data.brideName}</h1>
          <strong>{data.guestFullName}</strong>
          {data.sectionsOrder.includes('card') && <p style={{ whiteSpace: 'pre-line', marginTop: 14 }}>{data.invitationText}</p>}
          <h2 style={{ color: '#efcc91', marginTop: 26 }}>{date.fullLong} à {date.time}</h2>
          <p>{data.venueName}</p><p>{data.venueAddress}</p>
          {data.sectionsOrder.includes('card') && data.programItems.map((item, i) => (
            <p key={i} style={{ marginTop: 10 }}>{item.time} · {item.description}</p>
          ))}
          {data.sectionsOrder.includes('dresscode') && data.dressCode && <p style={{ marginTop: 18 }}>Tenue · {data.dressCode}</p>}
          {data.sectionsOrder.includes('rsvp') && (
            <p style={{ marginTop: 28 }}>{data.rsvpStatus === 'confirmed' ? 'Présence confirmée' : data.rsvpStatus === 'declined' ? 'Invitation déclinée' : 'Pour répondre, ouvrez l’invitation complète et utilisez la rubrique RSVP.'}</p>
          )}
          <a href="?direct=1" style={{ display: 'inline-block', padding: '12px 18px', background: '#efd29c', color: '#181510', borderRadius: 25, marginTop: 20 }}>Ouvrir l’invitation complète</a>
        </article>
      </div>
  )
  if (options.simple === '1') return <main>{summary}</main>

  const event: EventData = {
    presentationStyle: data.presentationStyle,
    coupleCutoutUrl: data.coupleCutoutUrl,
    id:                  data.eventId,
    groomName:           data.groomName,
    brideName:           data.brideName,
    eventDate:           data.eventDate,
    venueName:           data.venueName,
    venueAddress:        data.venueAddress,
    venueLat:            data.venueLat,
    venueLng:            data.venueLng,
    backgroundImageUrl:  data.backgroundImageUrl,
    invitationText:      data.invitationText,
    heroMessage:         data.heroMessage,
    envelopeMessage:     data.envelopeMessage,
    envelopeShowCouple:  data.envelopeShowCouple,
    showBranding:        data.showBranding,
    programItems:        data.programItems,
    rsvpDeadline:        data.rsvpDeadline,
    drinkOptions:        data.drinkOptions,
    themeColor:          data.themeColor,
    themeColorSecondary: data.themeColorSecondary,
    musicUrl:            data.musicUrl,
    musicVolume:         data.musicVolume,
    receptionGenres: data.receptionGenres,
    receptionTitle: data.receptionTitle,
    receptionMessage: data.receptionMessage,
    animatedGiftsEnabled: data.animatedGiftsEnabled,
    preferredGift: data.preferredGift,
    giftOptions:         data.giftOptions,
    giftPreferenceMessage: data.giftPreferenceMessage,
    showGiftPreferenceMessage: data.showGiftPreferenceMessage,
    showSectionNumbers: data.showSectionNumbers,
    sectionsOrder:       data.sectionsOrder,
    dressCode:           data.dressCode,
    dressColors:         data.dressColors,
    galleryImages:       data.galleryImages,
  }

  const guest: GuestData = {
    id:               data.guestId,
    fullName:         data.guestFullName,
    tableId:          data.guestTableId,
    tableName:        data.guestTableName,
    side:             data.guestSide,
    invitationToken:  data.invitationToken,
    rsvpStatus:       data.rsvpStatus,
    selectedDrinks:   data.selectedDrinks,
    guestbookMessage: data.guestbookMessage,
    giftChoice:       data.giftChoice,
  }

  return (
    <InvitationWrapper event={event} guest={guest} direct={options.direct === '1'}>
      {summary}
    </InvitationWrapper>
  )
}
