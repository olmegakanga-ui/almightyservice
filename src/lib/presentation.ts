/** Styles d'ouverture de l'invitation, dans l'ordre affiché dans les réglages. */
export const PRESENTATIONS = [
  ['classic', 'Classique — enveloppe dorée'],
  ['sealed', 'Enveloppe à sceau — l’invité touche pour ouvrir'],
  ['floral', 'Florale — ouverture rose et carte animée'],
  ['animated', 'Faire-part animé — présentation seule'],
  ['animated_full', 'Faire-part animé — avec réponse et QR code'],
  ['film', 'Film — la suite du Save the date'],
] as const

export type PresentationStyle = typeof PRESENTATIONS[number][0]

export const readPresentation = (value: unknown): PresentationStyle =>
  PRESENTATIONS.find(([key]) => key === value)?.[0] ?? 'classic'

export const PRESENTATION_HELP: Partial<Record<PresentationStyle, string>> = {
  animated: 'Le faire-part animé affiche uniquement la présentation, sans réponse, QR code, boissons, livre d’or ou carte. Les autres paramètres restent enregistrés.',
  animated_full: 'Après l’animation, l’invité descend pour répondre et retrouver toutes les sections activées.',
  film: 'Le film reprend les photos et le thème du Save the date, avec le nom de chaque invité. Sans Save the date préparé, l’enveloppe à sceau s’affiche à la place.',
}
