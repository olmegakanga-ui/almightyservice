const FALLBACK = '#C9A96E'

function channels(hex: string) {
  const value = /^#[0-9a-f]{6}$/i.test(hex) ? hex : FALLBACK
  return [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16))
}

/**
 * Équivalent de `color-mix(in srgb, color percent%, base)`, calculé en
 * JavaScript car la fonction CSS n'existe pas avant iOS 16.2.
 */
export function mixColor(color: string, percent: number, base: string, baseAlpha = 1) {
  const weight = percent / 100
  const alpha  = weight + (1 - weight) * baseAlpha
  const under  = channels(base)
  const rgb    = channels(color).map((c, i) =>
    Math.round((c * weight + under[i] * (1 - weight) * baseAlpha) / alpha)
  )
  return `rgba(${rgb.join(', ')}, ${Number(alpha.toFixed(3))})`
}
