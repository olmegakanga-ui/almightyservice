export const genres = [
  'Gospel', 'Musique chrétienne', 'Rumba congolaise', 'Afrobeat',
  'Ndombolo', 'Jazz', 'Musique classique', 'Musique traditionnelle',
]

export function cleanGenres(values: unknown): string[] {
  const result: string[] = []
  if (Array.isArray(values)) {
    for (const raw of values) {
      if (typeof raw !== 'string') continue
      const label = raw.normalize().trim().replace(/\s+/g, ' ')
      if (label && !result.some(item => item.localeCompare(label, 'fr', { sensitivity: 'accent' }) === 0)) {
        result.push(label)
      }
    }
  }
  return result
}

export const giftModes = {
  both: ['Aucune préférence', ''],
  envelope: ['Enveloppes de préférence', 'Si vous souhaitez nous offrir un cadeau, nous avons une préférence pour les enveloppes. Chaque attention nous touchera.'],
  present: ['Biens matériels de préférence', 'Pour aménager notre foyer, nous avons une préférence pour les cadeaux matériels. Chaque attention nous touchera.'],
  onlyEnvelope: ['Enveloppes uniquement', 'Si vous souhaitez nous faire un cadeau, nous vous remercions de privilégier exclusivement les enveloppes.'],
  onlyPresent: ['Biens matériels uniquement', 'Si vous souhaitez nous faire un cadeau, nous vous remercions de choisir un bien matériel pour notre foyer.'],
  hidden: ['Masquer la section', ''],
} as const

export type GiftMode = keyof typeof giftModes
export type PreferredGift = 'envelope' | 'present' | null

export function giftMode(options: string[], preferred?: PreferredGift): GiftMode {
  const envelope = options.includes('envelope')
  const present = options.includes('present')
  if (envelope && present) return preferred ?? 'both'
  return envelope ? 'onlyEnvelope' : present ? 'onlyPresent' : 'hidden'
}

export function giftSettings(mode: GiftMode) {
  const options = mode === 'hidden' ? [] : mode === 'onlyPresent' ? ['present']
    : mode === 'onlyEnvelope' ? ['envelope'] : ['envelope', 'present']
  const preferred: PreferredGift = mode === 'envelope' || mode === 'present' ? mode : null
  return { options, preferred, message: giftModes[mode][1] }
}
