/**
 * Enveloppe gaufrée : le film est calculé avec un papier vert pur et un intérieur neutre.
 * La carte graphique remplace le vert par la couleur du mariage, relief et ombres compris.
 */
export const ENVELOPE = '/films/enveloppe-gaufree-v1'

const VERTEX = 'attribute vec2 q;varying vec2 p;void main(){p=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);}'
const FRAGMENT = `precision mediump float;varying vec2 p;uniform sampler2D v;uniform vec3 c;
void main(){
  vec3 t=pow(texture2D(v,p).rgb,vec3(2.2));
  float n=(t.r+t.b)*.5,d=max(t.g-n,0.);
  gl_FragColor=vec4(pow(min(n*vec3(1.12,1.07,.991)+d*2.7*c,1.),vec3(1./2.2)),1.);
}`

export interface EnvelopeFilm {
  /** Lance l'ouverture ; rejette si la vidéo ne démarre pas. */
  play: () => Promise<void>
  destroy: () => void
}

/** Affiche l'enveloppe fermée. Rejette si le navigateur ne sait pas le faire. */
export async function createEnvelope(canvas: HTMLCanvasElement, video: HTMLVideoElement, color: string): Promise<EnvelopeFilm> {
  const gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: true })
  if (!gl) throw new Error('WebGL indisponible')
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, 'q')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Affichage impossible')
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const hex = /^#[0-9a-f]{6}$/i.test(color) ? color : '#C9A96E'
  const [r, g, b] = [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2)
  gl.uniform3f(gl.getUniformLocation(program, 'c'), r, g, b)
  const draw = (source: HTMLImageElement | HTMLVideoElement) => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  const image = new Image()
  await new Promise((done, fail) => { image.onload = done; image.onerror = fail; image.src = `${ENVELOPE}/ferme.webp` })
  draw(image)

  let gone = false
  let url = ''
  // Vidéo chargée d'un bloc : aucune coupure pendant l'ouverture, même avec un réseau instable.
  const loaded = fetch(`${ENVELOPE}/ouverture.mp4`).then(async response => {
    if (!response.ok) throw new Error('Film introuvable')
    url = URL.createObjectURL(new Blob([await response.blob()], { type: 'video/mp4' }))
    if (gone) { URL.revokeObjectURL(url); return }
    video.src = url
    video.load()
  })
  loaded.catch(() => {})

  const follow = () => {
    if (gone) return
    if (video.readyState > 1 && video.currentTime > 0) draw(video)
    if (video.ended) return
    if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(follow)
    else requestAnimationFrame(follow)
  }

  return {
    async play() {
      await loaded
      await video.play()
      follow()
      // La toute dernière image n'est pas toujours signalée par le navigateur.
      video.onended = () => { if (!gone) draw(video) }
    },
    destroy() {
      gone = true
      video.pause()
      if (url) URL.revokeObjectURL(url)
    },
  }
}
