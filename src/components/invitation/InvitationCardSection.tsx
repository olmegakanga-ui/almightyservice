'use client'

import { useEffect, useRef, useState } from 'react'
import { EventData, GuestData } from '@/types/invitation'
import { parseEventDate } from '@/lib/date-utils'

interface Props {
  event: EventData
  guest: GuestData
}

export default function InvitationCardSection({ event, guest }: Props) {
  const sectionRef            = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)
  const { fullLong: dateFormatted, time: timeFormatted } = parseEventDate(event.eventDate)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect() }
    }, { threshold: 0.08 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <section ref={sectionRef} style={{ padding: '120px 24px', position: 'relative' }}>
      <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, background: 'rgba(0,0,0,0.25)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: '1100px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 'clamp(48px, 6vw, 96px)', alignItems: 'start' }}>

          {/* Colonne gauche — texte invitation */}
          <div style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateX(0)' : 'translateX(-30px)', transition: 'all 1s cubic-bezier(0.16,1,0.3,1)' }}>
            <p aria-hidden="true" className="font-display invitation-section-number" style={{ textAlign: 'left' }} />
            <p className="label-overline" style={{ marginBottom: '24px', opacity: 0.9 }}>Invitation</p>

            <h2 className="font-script" style={{ fontSize: 'clamp(40px, 5vw, 64px)', color: 'white', lineHeight: 1.1, marginBottom: '32px', textShadow: '0 2px 20px rgba(0,0,0,0.5)' }}>
              {guest.fullName}
            </h2>

            <div style={{ marginBottom: '40px' }}>
  {event.invitationText.split('\n').map((line, i) => (
    line.trim() === '' ? (
      <div key={i} style={{ height: '1em' }} />
    ) : (
            <p key={i} className="font-invitation" style={{ fontSize: 'clamp(1.15rem, 2.1vw, 1.4rem)', color: 'rgba(255,255,255,0.95)', lineHeight: 1.75, fontStyle: 'italic', textShadow: '0 1px 8px rgba(0,0,0,0.6)', margin: '0 0 10px' }}>
        {line}
      </p>
    )
  ))}
</div>

            <div style={{ borderLeft: '2px solid var(--gold)', marginBottom: '40px', background: 'rgba(0,0,0,0.3)', padding: '16px 24px', borderRadius: '0 12px 12px 0' }}>
              <p className="font-display" style={{ fontSize: 'clamp(1rem, 1.8vw, 1.2rem)', color: 'var(--gold-light)', marginBottom: '4px', fontWeight: 500 }}>
                {dateFormatted}
              </p>
              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>
                à {timeFormatted} — {event.venueName}
              </p>
            </div>

            <p className="font-script" style={{ fontSize: '2rem', color: 'var(--gold)', opacity: 0.85, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Cordialement,<br />
              <span style={{ opacity: 0.95, fontSize: '2.4rem' }}>
                {event.groomName} &amp; {event.brideName}
              </span>
            </p>
          </div>

          {/* Colonne droite — programme */}
          <div style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateX(0)' : 'translateX(30px)', transition: 'all 1s cubic-bezier(0.16,1,0.3,1) 0.15s' }}>
            <p aria-hidden="true" className="font-display invitation-section-number" style={{ textAlign: 'left' }} />
            <p className="label-overline" style={{ marginBottom: '40px', opacity: 0.9 }}>Programme du jour</p>

            {/* Ligne du temps : elle se trace, puis chaque étape apparaît */}
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
              {event.programItems.length > 1 && (
                <span aria-hidden="true" style={{ position: 'absolute', left: '87px', top: '38px', bottom: '38px', width: '1px', background: 'linear-gradient(var(--gold), var(--gold-border))', transformOrigin: 'top', transform: visible ? 'scaleY(1)' : 'scaleY(0)', transition: `transform ${0.6 + event.programItems.length * 0.35}s ease-in-out 0.4s` }} />
              )}
              {event.programItems.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display:             'grid',
                    gridTemplateColumns: '72px 31px 1fr',
                    alignItems:          'center',
                    padding:             '24px 0',
                    opacity:             visible ? 1 : 0,
                    transform:           visible ? 'none' : 'translateX(26px)',
                    transition:          `all 0.9s cubic-bezier(0.16,1,0.3,1) ${0.5 + idx * 0.35}s`,
                  }}
                >
                  <p className="font-display" style={{ fontSize: '1.3rem', color: 'var(--gold)', opacity: 1, fontWeight: 500 }}>
                    {item.time}
                  </p>
                  <span aria-hidden="true" style={{ position: 'relative', justifySelf: 'center', width: '13px', height: '13px', borderRadius: '50%', background: 'var(--gold)', boxShadow: '0 0 0 5px var(--gold-border)', transform: visible ? 'scale(1)' : 'scale(0)', transition: `transform 0.6s cubic-bezier(0.34,1.56,0.64,1) ${0.5 + idx * 0.35}s` }} />
                  <p style={{ paddingLeft: '18px', color: 'rgba(255,255,255,0.95)', fontSize: '1rem', lineHeight: 1.6, textShadow: '0 1px 6px rgba(0,0,0,0.5)' }}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Lieu */}
            <div style={{ marginTop: '40px', padding: '20px 24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px', background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(201,169,110,0.3)', backdropFilter: 'blur(10px)' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.5">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                  <circle cx="12" cy="9" r="2.5"/>
                </svg>
              </div>
              <div>
                <p className="label-overline" style={{ marginBottom: '4px', opacity: 0.7 }}>Lieu</p>
                <p style={{ color: 'rgba(255,255,255,0.95)', fontSize: '0.9rem', fontWeight: 500 }}>{event.venueName}</p>
                <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.8rem', marginTop: '2px' }}>{event.venueAddress}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}