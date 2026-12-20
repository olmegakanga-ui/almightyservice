import type { EventData } from '@/types/invitation'

export default function ReceptionMusic({ event }: { event: EventData }) {
  return (
    <section aria-labelledby="reception-title" style={{ padding: '72px 24px', textAlign: 'center', overflowWrap: 'anywhere' }}>
      <p aria-hidden="true" className="font-display invitation-section-number" />
      <p className="label-overline">La réception</p>
      <h2 id="reception-title" className="font-display" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 300, margin: '12px 0 24px', color: 'white' }}>
        {event.receptionTitle || 'Ambiance musicale'}
      </h2>
      <ul style={{ listStyle: 'none', padding: 0, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10, maxWidth: 640, margin: 'auto' }}>
        {event.receptionGenres?.map(genre => (
          <li key={genre} style={{ border: '1px solid var(--gold-border)', borderRadius: 24, padding: '8px 18px', color: 'var(--gold)' }}>
            {genre}
          </li>
        ))}
      </ul>
      {event.receptionMessage && (
        <p style={{ maxWidth: 540, margin: '24px auto 0', whiteSpace: 'pre-line', lineHeight: 1.8, color: 'white' }}>
          {event.receptionMessage}
        </p>
      )}
    </section>
  )
}
