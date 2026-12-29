'use client'

import dynamic from 'next/dynamic'
import React, { useState, useEffect, useRef, useCallback } from 'react'
import AnimatedInvitation from '@/components/invitation/AnimatedInvitation'
import EnvelopeIntro from '@/components/invitation/EnvelopeIntro'
import FloralIntro from '@/components/invitation/FloralIntro'
import SealedIntro from '@/components/invitation/SealedIntro'
import { mixColor, readableAccent } from '@/lib/color'
import { markInvitationReady } from '@/lib/invitation-rescue'
import { markInvitationSeen } from '@/lib/invitation-tracking'
import { EventData, GuestData } from '@/types/invitation'
import HeroSection from '@/components/invitation/HeroSection'
import FloralHeroSection from '@/components/invitation/FloralHeroSection'
import CountdownSection from '@/components/invitation/CountdownSection'
import InvitationCardSection from '@/components/invitation/InvitationCardSection'
import RsvpSection from '@/components/invitation/RsvpSection'
import QRCodeSection from '@/components/invitation/QRCodeSection'
import DrinksSection from '@/components/invitation/DrinksSection'
import GuestbookSection from '@/components/invitation/GuestbookSection'
import ReceptionMusic from '@/components/invitation/ReceptionMusic'
import GiftSection from '@/components/invitation/GiftSection'
import DressCodeSection from '@/components/invitation/DressCodeSection'
import GallerySection from '@/components/invitation/GallerySection'
import MapSection from '@/components/invitation/MapSection'
import FooterSection from '@/components/invitation/FooterSection'

// Chargé seulement pour les mariages qui utilisent le film.
const FilmIntro = dynamic(() => import('@/components/invitation/FilmIntro'))
const SATIN = '/images/satin-bordeaux.webp'

// Les textes clairs des sections deviennent foncés sur le papier crème. Le serveur
// écrit les styles sans espace (« color:white »), le navigateur avec : il faut les deux.
const floral = (styles: string[]) => styles
  .flatMap(value => [`.floral-theme section:not(.floral-hero) [style*="${value}"]`, `.floral-theme footer [style*="${value}"]`])
  .join(',')

const Divider = () => (
  <div style={{
    height:     '1px',
    background: 'linear-gradient(90deg, transparent, rgba(201,169,110,0.2), transparent)',
    margin:     '0 48px',
  }} />
)

interface Props {
  event: EventData
  guest: GuestData
}

export default function InvitationWrapper({ event, guest }: Props) {
  const [introDone, setIntroDone] = useState(false)
  // Un changement d'état audio ne doit pas relancer les minuteries de l'intro.
  const completeIntro = useCallback(() => setIntroDone(true), [])
  const [started, setStarted]     = useState(false)
  const audioRef                  = useRef<HTMLAudioElement | null>(null)

  const style      = event.presentationStyle ?? 'classic'
  const film       = style === 'film' ? event.film : null
  // Une couleur de thème sombre serait illisible en texte sur le fond noir.
  const goldColor  = film ? '#e2ab5c' : readableAccent(event.themeColor || '#C9A96E', event.themeColorSecondary || '#D4B483')
  const goldLight  = film ? '#f0d3a0' : readableAccent(event.themeColorSecondary || '#D4B483', goldColor)
  const goldBorder = goldColor + '40'
  const goldSubtle = goldColor + '15'

  useEffect(() => {
    const rescued = markInvitationReady()
    if (!rescued) return
    const timer = setTimeout(completeIntro, 0)
    return () => clearTimeout(timer)
  }, [completeIntro])

  useEffect(() => {
    if (introDone) markInvitationSeen()
  }, [introDone])

  // ── Initialiser l'audio ───────────────────────────────────
  useEffect(() => {
    if (!event.musicUrl) return

    const audio       = new Audio()
    audio.crossOrigin = 'anonymous'
    audio.src         = event.musicUrl
    audio.loop        = true
    audio.volume      = (event.musicVolume ?? 30) / 100
    audio.preload     = 'none' // ne consomme le forfait qu'une fois la musique lancée
    audioRef.current  = audio

    return () => { audio.pause(); audio.src = '' }
  }, [event.musicUrl, event.musicVolume])

  // ── Démarrer au premier clic ──────────────────────────────
  useEffect(() => {
    if (!event.musicUrl || started) return

    const handler = () => {
      const audio = audioRef.current
      if (!audio) return
      audio.play()
        .then(() => setStarted(true))
        .catch(err => console.error('Audio play failed:', err))
    }

    document.addEventListener('click',      handler, { once: true })
    document.addEventListener('touchstart', handler, { once: true })

    return () => {
      document.removeEventListener('click',      handler)
      document.removeEventListener('touchstart', handler)
    }
  }, [event.musicUrl, started])


  // ── Sections dynamiques ───────────────────────────────────
  const numbering = event.showSectionNumbers !== false ? 'numbered-invitation' : ''
  const SECTIONS: Record<string, React.ReactNode> = {
    countdown: (
      <React.Fragment key="countdown">
        <CountdownSection eventDate={event.eventDate} />
        <Divider />
      </React.Fragment>
    ),
    card: (
      <React.Fragment key="card">
        <InvitationCardSection event={event} guest={guest} />
        <Divider />
      </React.Fragment>
    ),
    rsvp: (
      <React.Fragment key="rsvp">
        <RsvpSection
          deadline={event.rsvpDeadline}
          guestId={guest.id}
          eventId={event.id}
          initialStatus={guest.rsvpStatus}
        />
        <Divider />
      </React.Fragment>
    ),
    qrcode: (
      <React.Fragment key="qrcode">
        <QRCodeSection
          guestId={guest.id}
          guestName={guest.fullName}
          tableName={guest.tableName}
          invitationToken={guest.invitationToken}
          eventTitle={event.groomName + ' & ' + event.brideName}
          eventId={event.id}
        />
        <Divider />
      </React.Fragment>
    ),
    drinks: (
      <React.Fragment key="drinks">
        <DrinksSection
          categories={event.drinkOptions}
          guestId={guest.id}
          eventId={event.id}
          initialSelected={guest.selectedDrinks}
        />
        <Divider />
      </React.Fragment>
    ),
    guestbook: (
      <React.Fragment key="guestbook">
        <GuestbookSection
          guestId={guest.id}
          eventId={event.id}
          guestName={guest.fullName}
          initialMessage={guest.guestbookMessage}
        />
        <Divider />
      </React.Fragment>
    ),
    receptionMusic: !!event.receptionGenres?.length && (
      <React.Fragment key="receptionMusic">
        <ReceptionMusic event={event} />
        <Divider />
      </React.Fragment>
    ),
    gift: !!event.giftOptions.length && (
      <React.Fragment key="gift">
        <GiftSection
          guestId={guest.id}
          eventId={event.id}
          initialChoice={guest.giftChoice}
          preferredGift={event.preferredGift}
          giftOptions={event.giftOptions}
          giftPreferenceMessage={event.giftPreferenceMessage}
          showGiftPreferenceMessage={event.showGiftPreferenceMessage}
        />
        <Divider />
      </React.Fragment>
    ),
    map: (
      <React.Fragment key="map">
        <MapSection
          venueName={event.venueName}
          venueAddress={event.venueAddress}
          lat={event.venueLat}
          lng={event.venueLng}
        />
        <Divider />
      </React.Fragment>
    ),
    dresscode: (
      <React.Fragment key="dresscode">
        <DressCodeSection
          dressCode={event.dressCode}
          dressColors={event.dressColors}
        />
        <Divider />
      </React.Fragment>
    ),
    gallery: (
      <React.Fragment key="gallery">
        <GallerySection
          images={event.galleryImages}
          groomName={event.groomName}
          brideName={event.brideName}
        />
        <Divider />
      </React.Fragment>
    ),
  }

  // La liste vient du serveur, qui a déjà appliqué le repli par défaut.
  // Un tableau vide signifie « toutes les sections optionnelles désactivées »
  // et doit être respecté tel quel.
  const order = Array.isArray(event.sectionsOrder) ? event.sectionsOrder : []
  if (style === 'animated' || style === 'animated_full') {
    const extras = order.filter(key => SECTIONS[key] && (key === 'gift' ? event.animatedGiftsEnabled : key === 'receptionMusic' || style === 'animated_full'))
    return (
      <AnimatedInvitation event={event} onReveal={markInvitationSeen} full={style === 'animated_full'}>
        {extras.length > 0 && (
          <div className={numbering} style={{ overflow: 'hidden', background: `linear-gradient(${mixColor(event.themeColor || '#C9A96E', 30, '#120d10')}, ${mixColor(event.themeColor || '#C9A96E', 16, '#120d10')})`, color: 'white', '--gold': goldColor, '--gold-light': goldLight, '--gold-border': goldBorder } as React.CSSProperties}>
            {extras.map(key => SECTIONS[key])}
          </div>
        )}
      </AnimatedInvitation>
    )
  }

  return (
    <>
      {/* Animation d'ouverture */}
      {!introDone && (
        event.presentationStyle === 'floral' ? <FloralIntro
          groomName={event.groomName}
          brideName={event.brideName}
          guestName={guest.fullName}
          eventDate={event.eventDate}
          venueName={event.venueName}
          photoUrl={event.galleryImages[0] || event.backgroundImageUrl || null}
          showCouple={event.envelopeShowCouple}
          showBranding={event.showBranding}
          onComplete={completeIntro}
        /> : film ? <FilmIntro
          config={film}
          guestName={guest.fullName}
          eventDate={event.eventDate}
          venueName={event.venueName}
          onComplete={completeIntro}
        /> : style === 'sealed' ? <SealedIntro
          groomName={event.groomName}
          brideName={event.brideName}
          guestName={guest.fullName}
          themeColor={event.themeColor || '#C9A96E'}
          envelopeMessage={event.envelopeMessage}
          showCouple={event.envelopeShowCouple}
          showBranding={event.showBranding}
          onComplete={completeIntro}
        /> : <EnvelopeIntro
          groomName={event.groomName}
          brideName={event.brideName}
          guestName={guest.fullName}
          themeColor={event.themeColor || '#C9A96E'}
          themeColorSecondary={event.themeColorSecondary || '#D4B483'}
          eventDate={event.eventDate}
          venueName={event.venueName}
          envelopeMessage={event.envelopeMessage}
          showCouple={event.envelopeShowCouple}
          showBranding={event.showBranding}
          onComplete={completeIntro}
        />
      )}

      {/* Fond fixe */}
      <div
        aria-hidden
        style={{
          position:           'fixed',
          top: 0, right: 0, bottom: 0, left: 0,
          zIndex:             0,
          backgroundImage:    event.presentationStyle === 'floral'
            ? "url('/images/floral-invitation-v2.webp')"
            : `url(${film ? SATIN : event.backgroundImageUrl})`,
          backgroundSize:     'cover',
          backgroundPosition: 'center',
          backgroundRepeat:   'no-repeat',
        }}
      >
        <div style={{
          position:   'absolute',
          top: 0, right: 0, bottom: 0, left: 0,
          background: event.presentationStyle === 'floral' ? 'rgba(248,226,218,.68)' : film ? 'linear-gradient(rgba(14,4,8,.38), rgba(14,4,8,.6))' : `linear-gradient(160deg,
                        ${mixColor(event.themeColor || '#C9A96E', 26, '#000000', 0.80)} 0%,
                        ${mixColor(event.themeColorSecondary || '#D4B483', 22, '#000000', 0.62)} 50%,
                        ${mixColor(event.themeColor || '#C9A96E', 28, '#000000', 0.84)} 100%)`,
        }} />
      </div>

      {/* Grain cinématique */}
      <div
        aria-hidden
        className={event.presentationStyle === 'floral' ? '' : 'grain-overlay'}
        style={{ position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 1, pointerEvents: 'none' }}
      />

      {/* Contenu */}
      <main
        data-invite-content
        className={[numbering, event.presentationStyle === 'floral' ? 'floral-theme' : ''].filter(Boolean).join(' ')}
        style={{
          position:   'relative',
          zIndex:     2,
          minHeight:  '100vh',
          // Les sections glissent depuis les côtés : sans cela, la page déborde et décale l'ouverture sur téléphone.
          overflow:   'hidden',
          opacity:    introDone ? 1 : 0,
          transition: 'opacity 0.8s ease',
          '--gold':        event.presentationStyle === 'floral' ? '#9c6572' : goldColor,
          '--gold-light':  event.presentationStyle === 'floral' ? '#80515e' : goldLight,
          '--gold-border': event.presentationStyle === 'floral' ? '#d7adb6' : goldBorder,
          '--gold-subtle': event.presentationStyle === 'floral' ? '#f4d9dd' : goldSubtle,
        } as React.CSSProperties}
      >
        {event.presentationStyle === 'floral' && <style>{`
          .floral-theme { color:#63494e; background:linear-gradient(180deg,#faeae4b0,#f8e3dccc); }
          .floral-theme section:not(.floral-hero),.floral-theme footer {
            max-width:880px; margin:18px auto; border:1px solid #e9c8c7;
            border-radius:26px; background:#fff9f2e8; box-shadow:0 10px 35px #9c6d6c20;
            overflow:hidden;
          }
          ${floral(['color: white', 'color:white', 'color: rgba(255, 255, 255', 'color: rgba(255,255,255', 'color:rgba(255,255,255'])} {
            color:#664e53!important; text-shadow:none!important;
          }
          ${floral(['background: rgba(0, 0, 0', 'background: rgba(0,0,0', 'background:rgba(0,0,0'])} {
            background:rgba(255,250,246,.72)!important;
          }
          .floral-theme section:not(.floral-hero) textarea,
          .floral-theme section:not(.floral-hero) input {
            color:#5e4449!important; background:#fffaf7!important;
          }
          .floral-theme .label-overline { color:#946771!important; }
          .floral-theme .glass,.floral-theme .glass-light,.floral-theme .glass-strong {
            background:rgba(255,250,247,.84)!important; border-color:#e7c6c4!important;
          }
          .floral-theme .divider-gold { opacity:.45; }
          @media(max-width:920px) { .floral-theme section:not(.floral-hero),.floral-theme footer { margin:14px 12px; } }
        `}</style>}
        {/* Hero — toujours en premier */}
        {event.presentationStyle === 'floral'
          ? <FloralHeroSection event={event} guest={guest} />
          : <HeroSection event={event} guest={guest} active={introDone} />}
        <Divider />

        {/* Sections dans l'ordre configuré */}
        {order.map(key => SECTIONS[key] ?? null)}

        {/* Footer — toujours en dernier */}
        <FooterSection event={event} />
      </main>
    </>
  )
}
