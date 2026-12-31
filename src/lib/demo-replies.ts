/** Réponses données dans l'invitation d'essai : gardées dans l'onglet, jamais envoyées. */
export interface DemoReply {
  name: string
  status: 'pending' | 'confirmed' | 'declined'
  drinks: string[]
  message: string
}

const KEY = 'almighty-demo'

export function readDemoReply(): DemoReply | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    return value && typeof value.name === 'string' ? value : null
  } catch { return null }
}

export function startDemoReply(name: string) {
  save({ name, status: 'pending', drinks: [], message: '' })
}

export function recordDemoReply(url: string, body: Record<string, unknown>) {
  const reply = readDemoReply()
  if (!reply) return
  if (url === '/api/rsvp') reply.status = body.status as DemoReply['status']
  if (url === '/api/drinks') reply.drinks = (body.drinks as { name: string }[]).map(d => d.name)
  if (url === '/api/guestbook') reply.message = String(body.message)
  save(reply)
}

function save(reply: DemoReply) {
  try { sessionStorage.setItem(KEY, JSON.stringify(reply)) } catch { /* navigation privée : l'essai marche sans */ }
}
