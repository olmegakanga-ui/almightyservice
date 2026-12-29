import { ENVELOPE } from './envelope-film'

export const FRAME_W = 360, FRAME_H = 300
const COLUMNS = 8

export interface Sprite { sheet: HTMLCanvasElement; columns: number }

const load = (name: string) => new Promise<HTMLImageElement>((done, fail) => {
  const image = new Image()
  image.onload = () => done(image)
  image.onerror = () => fail(new Error('Image introuvable'))
  image.src = `${ENVELOPE}/${name}`
})

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

/**
 * Papillon calculé en deux couches : ses couleurs propres (nervures, bord brun, corps)
 * et la lumière reçue par la partie colorée des ailes, qui prend la couleur du mariage.
 */
export async function loadButterfly(color: string): Promise<Sprite> {
  const [own, tinted] = await Promise.all([load('papillon.webp'), load('papillon-teinte.webp')])
  const sheet = document.createElement('canvas')
  sheet.width = own.naturalWidth
  sheet.height = own.naturalHeight
  const layer = document.createElement('canvas')
  layer.width = sheet.width
  layer.height = FRAME_H
  const target = sheet.getContext('2d'), mask = layer.getContext('2d', { willReadFrequently: true })
  if (!target || !mask) throw new Error('Affichage impossible')

  const hex = /^#[0-9a-f]{6}$/i.test(color) ? color : '#C9A96E'
  const tint = [1, 3, 5].map(i => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255) * 1.35 + 0.03)
  const linear = Float32Array.from({ length: 256 }, (_, i) => toLinear(i / 255))
  const encoded = Uint8ClampedArray.from({ length: 4096 }, (_, i) => {
    const v = i / 4095
    return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))
  })

  for (let y = 0; y < sheet.height; y += FRAME_H) {
    mask.clearRect(0, 0, layer.width, FRAME_H)
    mask.drawImage(own, 0, -y)
    const pixels = mask.getImageData(0, 0, layer.width, FRAME_H)
    mask.drawImage(tinted, 0, -y)
    const light = mask.getImageData(0, 0, layer.width, FRAME_H).data
    const data = pixels.data
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i + 3]) continue
      const l = linear[light[i]]
      for (let k = 0; k < 3; k++) data[i + k] = encoded[Math.min(4095, Math.round((linear[data[i + k]] + l * tint[k]) * 4095))]
    }
    target.putImageData(pixels, 0, y)
    await new Promise(next => setTimeout(next, 0)) // laisse respirer les petits téléphones
  }
  return { sheet, columns: COLUMNS }
}
