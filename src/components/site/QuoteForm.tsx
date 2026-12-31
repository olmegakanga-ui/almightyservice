'use client'

import { useState } from 'react'
import { PHONE_DISPLAY, PHONE_HREF, whatsappLink } from '@/lib/contact'
import { SERVICES } from '@/lib/services'
import styles from './form.module.css'

const WITH_DATE = ['invitations', 'evenementiel', 'wedding']
const HINTS: Record<string, string> = {
  invitations:  'Nombre d’invités, style souhaité…',
  numerique:    'Votre activité et ce que le site ou l’application doit faire…',
  informatique: 'La panne ou l’installation, le nombre de postes…',
  evenementiel: 'Le type d’événement, le lieu, le nombre d’invités…',
  wedding:      'Le lieu, le nombre d’invités, ce qui est déjà prêt…',
}

export default function QuoteForm({ initial }: { initial?: string }) {
  const [service, setService] = useState<string>(SERVICES.some(s => s.id === initial) ? initial! : '')
  const [form, setForm]       = useState({ name: '', phone: '', date: '', message: '', website: '' })
  const [state, setState]     = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError]     = useState('')

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))
  const withDate = WITH_DATE.includes(service)
  const label = SERVICES.find(s => s.id === service)?.name ?? ''

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (state === 'sending') return
    if (!service) { setError('Choisissez un service.'); return }
    setError('')
    setState('sending')
    try {
      const res = await fetch('/api/devis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, date: withDate ? form.date : '', service }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error)
      setState('sent')
      window.scrollTo(0, 0)
    } catch (err) {
      setError((err instanceof Error && !(err instanceof TypeError) && err.message) || 'La connexion a échoué. Réessayez.')
      setState('idle')
    }
  }

  if (state === 'sent') {
    const text = [
      `Bonjour Almighty Service, je suis ${form.name.trim()}.`,
      `Je viens d’envoyer une demande de devis : ${label}.`,
      withDate && form.date ? `Date : ${form.date.split('-').reverse().join('/')}.` : '',
      form.message.trim(),
    ].filter(Boolean).join('\n')
    return (
      <div className={styles.done} role="status">
        <h1>Votre demande est bien arrivée</h1>
        <p>Nous vous contacterons au {form.phone}. Pour aller plus vite, vous pouvez aussi nous écrire maintenant : le message est déjà prêt.</p>
        <a className={styles.submit} href={whatsappLink(text)} target="_blank" rel="noopener noreferrer">Continuer sur WhatsApp</a>
      </div>
    )
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <h1>Demander un devis</h1>
      <p className={styles.lead}>Décrivez votre projet en quelques mots. Vous préférez parler ? Appelez le <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>.</p>

      <fieldset className={styles.choices}>
        <legend>De quoi avez-vous besoin ?</legend>
        {SERVICES.map(s => (
          <label key={s.id} className={service === s.id ? styles.chosen : undefined}>
            <input type="radio" name="service" value={s.id} checked={service === s.id} onChange={() => { setService(s.id); setError('') }} />
            {s.name}
          </label>
        ))}
      </fieldset>

      <label className={styles.field}>Votre nom
        <input value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} />
      </label>
      <label className={styles.field}>Votre numéro WhatsApp ou téléphone
        <input value={form.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" maxLength={24} placeholder="0812 345 678" />
      </label>
      {withDate && (
        <label className={styles.field}>Date de l’événement, si vous la connaissez
          <input value={form.date} onChange={set('date')} type="date" />
        </label>
      )}
      <label className={styles.field}>Votre projet
        <textarea value={form.message} onChange={set('message')} rows={5} maxLength={1500} placeholder={HINTS[service] ?? 'Ce que vous voulez faire…'} />
      </label>
      <input className={styles.trap} value={form.website} onChange={set('website')} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" className={styles.submit} disabled={state === 'sending'}>
        {state === 'sending' ? 'Envoi en cours…' : 'Envoyer ma demande'}
      </button>
      <p className={styles.note}>Vos coordonnées servent uniquement à répondre à cette demande.</p>
    </form>
  )
}
