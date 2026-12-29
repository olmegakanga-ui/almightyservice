const FALLBACK = '#C9A96E'

function channels(hex: string) {
  const value = /^#[0-9a-f]{6}$/i.test(hex) ? hex : FALLBACK
  return [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16))
}

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Teinte lisible sur les fonds sombres : la première couleur assez claire, sinon la dernière éclaircie. */
export function readableAccent(...colors: string[]) {
  const light = colors.find(color => luminance(color) > 0.17)
  if (light) return light
  const mixed = channels(colors[colors.length - 1]).map(c => Math.round(c * 0.35 + 235 * 0.65).toString(16).padStart(2, '0'))
  return `#${mixed.join('')}`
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
