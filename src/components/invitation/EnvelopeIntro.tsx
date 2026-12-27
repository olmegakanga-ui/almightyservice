'use client'

import { useEffect, useState } from 'react'
import { mixColor } from '@/lib/color'

interface Props {
  groomName:            string
  brideName:            string
  guestName:            string
  themeColor:           string
  themeColorSecondary?: string
  eventDate:            string
  venueName:            string
  envelopeMessage?:     string | null
  showCouple?:          boolean
  showBranding?:        boolean
  onComplete:           () => void
}

/** Crème du thème — lisible sur n'importe quel fond profond. */
const CREAM = '#EFE3CE'

/** Formule affichée quand les mariés n'en ont pas défini une. */
const DEFAULT_MESSAGE = 'vous prient de leur faire l\u2019honneur'

export default function EnvelopeIntro({
  groomName,
  brideName,
  guestName,
  themeColor,
  envelopeMessage,
  showCouple = true,
  showBranding = true,
  onComplete,
}: Props) {
  const [phase, setPhase] = useState<'idle' | 'open' | 'rise' | 'fadeout'>('idle')

  useEffect(() => {
    // Phase 1 — apparition enveloppe
    const t1 = setTimeout(() => setPhase('open'),    800)
    // Phase 2 — ouverture rabat
    const t2 = setTimeout(() => setPhase('rise'),    2200)
    // Phase 3 — carte monte
    const t3 = setTimeout(() => setPhase('fadeout'), 3800)
    // Phase 4 — disparition complète
    const t4 = setTimeout(() => onComplete(),        4800)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4) }
  }, [onComplete])

  const gold    = themeColor || '#C9A96E'
  const message = envelopeMessage && envelopeMessage.trim() !== ''
    ? envelopeMessage
    : DEFAULT_MESSAGE

  // Matières teintées par la couleur du thème — mélangées à du noir pour rester profondes.
  const bgDeep     = mixColor(gold, 22, '#0A0806')   // fond de scène
  const bgVignette = mixColor(gold, 10, '#050403')   // bords assombris
  const paperBack  = mixColor(gold, 26, '#120E0A')   // dos de l'enveloppe
  const paperFront = mixColor(gold, 20, '#0E0B08')   // rabat
  const cardTop    = mixColor(gold, 18, '#17120D')   // carte, haut
  const cardBottom = mixColor(gold, 12, '#100C09')   // carte, bas

  return (
    <div
      data-invite-intro
      style={{
        position:       'fixed',
        top: 0, right: 0, bottom: 0, left: 0,
        zIndex:         9999,
        background:     bgDeep,
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        opacity:        phase === 'fadeout' ? 0 : 1,
        transition:     phase === 'fadeout' ? 'opacity 1s ease' : 'none',
        pointerEvents:  phase === 'fadeout' ? 'none' : 'all',
      }}
    >
      {/* Vignettage — assombrit les bords, garde le centre lumineux */}
      <div style={{
        position:      'absolute',
        top: 0, right: 0, bottom: 0, left: 0,
        background:    `radial-gradient(ellipse 70% 70% at 50% 48%, transparent 0%, ${bgVignette} 100%)`,
        pointerEvents: 'none',
      }} />

      {/* Halo central teinté */}
      <div style={{
        position:      'absolute',
        top: 0, right: 0, bottom: 0, left: 0,
        background:    `radial-gradient(ellipse at 50% 50%, ${gold}22 0%, transparent 65%)`,
        pointerEvents: 'none',
      }} />

      <style>{`@keyframes envelope-in { from { opacity: 0; transform: translateY(30px) scale(0.95); } to { opacity: 1; transform: none; } }`}</style>

      {/* Logo */}
      {showBranding && (
        <p style={{
          fontFamily:    'var(--font-script)',
          fontSize:      'clamp(1.4rem, 3vw, 2rem)',
          color:         CREAM,
          opacity:       0.72,
          marginBottom:  '48px',
          letterSpacing: '0.05em',
          position:      'relative',
          zIndex:        2,
          textShadow:    '0 2px 16px rgba(0,0,0,0.6)',
        }}>
          AlmightyService
        </p>
      )}

      {/* Enveloppe */}
      <div style={{
        position:   'relative',
        width:      'clamp(280px, 50vw, 420px)',
        zIndex:     2,
        // En CSS pur : l'enveloppe apparaît même si le JavaScript tarde.
        animation:  'envelope-in 0.8s cubic-bezier(0.16,1,0.3,1) both',
      }}>

        {/* Corps enveloppe */}
        <div style={{
          width:        '100%',
          paddingTop:   '65%',
          background:   `linear-gradient(145deg, ${paperBack}, ${paperFront})`,
          border:       `1px solid ${gold}55`,
          borderRadius: '4px 4px 8px 8px',
          position:     'relative',
          boxShadow:    `0 20px 60px rgba(0,0,0,0.7), 0 0 50px ${gold}22`,
          overflow:     'hidden',
        }}>

          {/* Lignes décoratives intérieures */}
          <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, background: `linear-gradient(135deg, ${gold}0D 25%, transparent 25%) -10px 0, linear-gradient(225deg, ${gold}0D 25%, transparent 25%) -10px 0`, backgroundSize: '20px 20px' }} />

          {/* Diagonales bas enveloppe */}
          <svg style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '60%' }} viewBox="0 0 420 160" preserveAspectRatio="none">
            <polygon points="0,160 210,60 420,160" fill={`${gold}26`} />
            <polygon points="0,160 210,60 420,160" fill="none" stroke={`${gold}45`} strokeWidth="0.5" />
          </svg>
        </div>

        {/* Rabat supérieur — s'ouvre */}
        <div style={{
          position:        'absolute',
          top:             0,
          left:            0,
          right:           0,
          height:          '55%',
          transformOrigin: 'top center',
          transform:       phase === 'open' || phase === 'rise' || phase === 'fadeout'
            ? 'perspective(600px) rotateX(-160deg)'
            : 'perspective(600px) rotateX(0deg)',
          transition:      'transform 1s cubic-bezier(0.4,0,0.2,1)',
          zIndex:          3,
        }}>
          <svg width="100%" height="100%" viewBox="0 0 420 160" preserveAspectRatio="none">
            <polygon points="0,0 420,0 210,140" fill={paperBack} stroke={`${gold}55`} strokeWidth="0.5" />
            {/* Sceau central */}
            <circle cx="210" cy="60" r="20" fill={`${gold}35`} stroke={`${gold}80`} strokeWidth="1" />
            <text x="210" y="65" textAnchor="middle" fill={CREAM} fontSize="14" fontFamily="serif" opacity="0.9">A</text>
          </svg>
        </div>

        {/* Carte qui sort de l'enveloppe */}
        <div style={{
          position:     'absolute',
          left:         '8%',
          right:        '8%',
          bottom:       '5%',
          background:   `linear-gradient(160deg, ${cardTop}, ${cardBottom})`,
          border:       `1px solid ${gold}4D`,
          borderRadius: '4px',
          padding:      'clamp(16px, 3vw, 28px)',
          transform:    phase === 'rise' || phase === 'fadeout'
            ? 'translateY(-85%)'
            : 'translateY(10%)',
          transition:   'transform 1.2s cubic-bezier(0.16,1,0.3,1)',
          zIndex:       phase === 'rise' || phase === 'fadeout' ? 5 : 1,
          boxShadow:    `0 8px 32px rgba(0,0,0,0.6), 0 0 24px ${gold}26`,
          textAlign:    'center',
        }}>

          {/* Ligne décorative top */}
          <div style={{ height: '1px', background: `linear-gradient(90deg, transparent, ${gold}90, transparent)`, marginBottom: 'clamp(10px, 2vw, 16px)' }} />

          <p style={{ fontFamily: 'var(--font-body)', fontSize: 'clamp(0.55rem, 1.2vw, 0.65rem)', letterSpacing: '0.3em', textTransform: 'uppercase', color: CREAM, opacity: 0.75, marginBottom: 'clamp(6px, 1.5vw, 10px)' }}>
            Invitation
          </p>

          {/* Noms du couple — affichage optionnel */}
          {showCouple && (
            <p style={{ fontFamily: 'var(--font-script)', fontSize: 'clamp(1.1rem, 2.5vw, 1.6rem)', color: 'white', lineHeight: 1.2, marginBottom: 'clamp(4px, 1vw, 8px)' }}>
              {groomName} &amp; {brideName}
            </p>
          )}

          {/* Formule d'invitation — configurable */}
          <p style={{
            fontFamily:   'var(--font-body)',
            fontSize:     'clamp(0.6rem, 1.3vw, 0.72rem)',
            color:        'rgba(255,255,255,0.6)',
            marginBottom: 'clamp(6px, 1.5vw, 12px)',
            fontStyle:    'italic',
            lineHeight:   1.5,
            whiteSpace:   'pre-line',
          }}>
            {message}
          </p>

          <p style={{ fontFamily: 'var(--font-script)', fontSize: 'clamp(0.9rem, 2vw, 1.2rem)', color: CREAM, opacity: 0.95 }}>
            {guestName}
          </p>

          {/* Ligne décorative bottom */}
          <div style={{ height: '1px', background: `linear-gradient(90deg, transparent, ${gold}90, transparent)`, marginTop: 'clamp(10px, 2vw, 16px)' }} />
        </div>
      </div>

      {/* Texte invitation sous enveloppe */}
      <p style={{
        marginTop:     '40px',
        fontFamily:    'var(--font-body)',
        fontSize:      'clamp(0.65rem, 1.5vw, 0.75rem)',
        letterSpacing: '0.25em',
        textTransform: 'uppercase',
        color:         CREAM,
        position:      'relative',
        zIndex:        2,
        opacity:       phase === 'rise' || phase === 'fadeout' ? 0.5 : 0,
        transition:    'opacity 0.8s ease 0.5s',
      }}>
        Découvrez votre invitation
      </p>

      {/* Particules */}
      {(phase === 'rise' || phase === 'fadeout') && (
        <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 1 }}>
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              style={{
                position:     'absolute',
                width:        `${2 + Math.random() * 3}px`,
                height:       `${2 + Math.random() * 3}px`,
                borderRadius: '50%',
                background:   CREAM,
                left:         `${20 + Math.random() * 60}%`,
                top:          `${30 + Math.random() * 40}%`,
                opacity:      0,
                animation:    `particle${i % 3} 1.5s ease-out ${i * 0.1}s forwards`,
              }}
            />
          ))}
        </div>
      )}

      {/* Générer les trajectoires aléatoires uniquement avec les particules, après hydratation. */}
      {(phase === 'rise' || phase === 'fadeout') && <style>{`
        @keyframes particle0 {
          0%   { opacity: 0; transform: translate(0, 0) scale(1); }
          20%  { opacity: 0.8; }
          100% { opacity: 0; transform: translate(${Math.random() > 0.5 ? '' : '-'}${30 + Math.floor(Math.random() * 60)}px, -${40 + Math.floor(Math.random() *80)}px) scale(0); }
        }
        @keyframes particle1 {
          0%   { opacity: 0; transform: translate(0, 0) scale(1); }
          20%  { opacity: 0.6; }
          100% { opacity: 0; transform: translate(${Math.random() > 0.5 ? '' : '-'}${20 + Math.floor(Math.random() * 50)}px, -${30 + Math.floor(Math.random() *70)}px) scale(0); }
        }
        @keyframes particle2 {
          0%   { opacity: 0; transform: translate(0, 0) scale(1); }
          20%  { opacity: 0.9; }
          100% { opacity: 0; transform: translate(${Math.random() > 0.5 ? '' : '-'}${40 + Math.floor(Math.random() * 40)}px, -${50 + Math.floor(Math.random() *60)}px) scale(0); }
        }
      `}</style>}
    </div>
  )
}
