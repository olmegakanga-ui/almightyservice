import { useState } from 'react'
import { cleanGenres, genres } from '@/lib/reception'

interface Props {
  active: boolean
  toggle: () => void
  selected: string[]
  change: (genres: string[]) => void
  inputStyle: React.CSSProperties
}

export default function ReceptionMusicSettings({ active, toggle, selected, change, inputStyle }: Props) {
  const [draft, setDraft] = useState('')
  const combined = cleanGenres([...selected, draft])
  const add = () => {
    if (combined.length <= selected.length) return
    change(combined)
    setDraft('')
  }
  const chip = {
    padding: '9px 14px', borderRadius: 24, cursor: 'pointer',
    border: '1px solid var(--gold-border, #827050)', overflowWrap: 'anywhere' as const,
  }
  return (
    <>
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', color: 'white' }}>
        <input type="checkbox" checked={active} onChange={toggle} />
        Afficher l’ambiance musicale de la réception
      </label>
      <p style={{ fontSize: 13, lineHeight: 1.6 }}>
        Information destinée aux invités. La musique de fond de la page reste indépendante.
        Vous pouvez déplacer cette rubrique dans Sections.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {cleanGenres([...selected, ...genres]).map(label => {
          const checked = selected.includes(label)
          return (
            <button type="button" key={label} aria-pressed={checked}
              onClick={() => change(checked ? selected.filter(item => item !== label) : [...selected, label])}
              style={{ ...chip, color: checked ? '#211907' : 'white', background: checked ? 'var(--gold-light)' : 'transparent' }}>
              {label}{checked && ' ×'}
            </button>
          )
        })}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <input style={{ ...inputStyle, flex: '1 1 200px', minWidth: 0 }} maxLength={80}
          placeholder="Ajouter un autre genre musical" aria-label="Autre genre musical"
          value={draft} onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
        <button type="button" onClick={add} disabled={combined.length === selected.length}
          style={{ ...chip, color: 'var(--gold-light)', background: 'transparent' }}>+ Ajouter</button>
      </div>
      {draft.trim() && combined.length === selected.length && <small>Ce genre est déjà sélectionné.</small>}
      {active && !selected.length && <small role="status">La rubrique restera masquée tant qu’aucun genre n’est sélectionné.</small>}
    </>
  )
}
