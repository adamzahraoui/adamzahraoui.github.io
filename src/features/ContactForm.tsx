import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { profile } from '../data/portfolio'
import { useLocale } from '../locales/useLocale'
import { apiFetch, useApiCapabilities } from '../lib/runtime'

export default function ContactForm() {
  const { t } = useLocale()
  const status = useApiCapabilities()
  const mode = status === 'pending' ? 'checking' : status === 'offline' ? 'mailto' : status.contact
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error' | 'limited' | 'invalid'>('idle')
  const [draft, setDraft] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'sending') return
    const form = event.currentTarget
    const data = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, String(value).trim()]),
    )
    if (data.website || !data.name || !data.email || !data.subject || !data.message) {
      setState('invalid')
      return
    }
    setState('sending')
    const mail =
      'mailto:' +
      profile.email +
      '?' +
      new URLSearchParams({
        subject: data.subject,
        body: `${data.name} <${data.email}>\n\n${data.message}`,
      })
        .toString()
        .replace(/\+/g, '%20')
    setDraft('')
    try {
      if (mode !== 'mailto') {
        const response = await apiFetch(
          '/contact',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          },
          12_000,
        )
        if (response.status === 429) {
          setState('limited')
          return
        }
        const result = await response.json()
        if (!response.ok) throw new Error()
        if (result.mode === 'sent') {
          form.reset()
          setState('sent')
          return
        }
        if (result.mode !== 'mailto') throw new Error('Invalid contact result')
      }
      setDraft(mail)
      setState('idle')
      window.location.href = mail
    } catch {
      setDraft(mail)
      setState('error')
    }
  }
  return (
    <form className="contact-form" onSubmit={submit} data-reveal>
      <div className="form-pair">
        <label>
          {t('Name')}
          <input name="name" autoComplete="name" required maxLength={100} />
        </label>
        <label>
          Email
          <input name="email" required type="email" autoComplete="email" maxLength={254} />
        </label>
      </div>
      <label>
        {t('Subject')}
        <input name="subject" required maxLength={140} />
      </label>
      <label>
        {t('Message')}
        <textarea name="message" required rows={4} maxLength={3000} />
      </label>
      <div hidden>
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button className="button primary" disabled={state === 'sending' || mode === 'checking'}>
        {state === 'sending' ? t('Sending…') : mode === 'mailto' ? t('Open email draft') : t('Send message')}
        <ArrowUpRight size={16} />
      </button>
      <small role="status">
        {state === 'sent'
          ? t('Message sent.')
          : state === 'limited'
            ? t('Too many requests. Please try later or email me directly.')
            : state === 'error'
              ? t('Delivery could not be confirmed. Your message is still here.')
              : state === 'invalid'
                ? t('Complete the required fields.')
                : draft
                  ? t('Review the draft in your email app, then send it there.')
                  : mode === 'mailto'
                    ? t('This form opens your email app.')
                    : ''}
      </small>
      {draft && (
        <a className="text-link" href={draft}>
          {state === 'error' ? t('Open email draft') : t('Reopen draft')}
          <ArrowUpRight size={14} />
        </a>
      )}
    </form>
  )
}
