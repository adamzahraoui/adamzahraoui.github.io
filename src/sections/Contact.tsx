import { ArrowDownToLine, ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { useState } from 'react'
import type { PointerEvent } from 'react'
import { GithubIcon, LinkedinIcon } from '../components/BrandIcons'
import { Label } from '../components/Identity'
import { local, profile } from '../data/portfolio'
import ContactForm from '../features/ContactForm'
import { useLocale } from '../locales/useLocale'
import { useReduced } from '../lib/motion'

export default function Contact() {
  const { lang, t } = useLocale()
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null)
  const reduced = useReduced()
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
  }
  function move(event: PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--contact-x', event.clientX - rect.left + 'px')
    event.currentTarget.style.setProperty('--contact-y', event.clientY - rect.top + 'px')
  }
  return (
    <section className="contact-shell" id="contact" onPointerMove={move}>
      <div className="section frame contact">
        <div data-reveal>
          <Label>{t('CONTACT')}</Label>
          <h2 className="section-title">
            {t('Let’s build something')} <em>{t('meaningful.')}</em>
          </h2>
          <p>{local(profile.available, lang)}</p>
          <div className="email-line">
            <Mail size={18} />
            <a href={'mailto:' + profile.email}>{profile.email}</a>
            <button
              className="icon-button"
              onClick={() => void copy()}
              aria-label={t('Copy email')}
              title={t('Copy email')}
            >
              {copied === 'yes' ? <Check size={17} /> : <Copy size={17} />}
            </button>
          </div>
          <span className="copy-status" role="status">
            {copied === 'yes'
              ? t('Email copied')
              : copied === 'failed'
                ? t('Select the email address to copy it.')
                : ''}
          </span>
          <div className="socials">
            <a href={profile.github}>
              <GithubIcon /> GitHub <ArrowUpRight size={14} />
            </a>
            <a href={profile.linkedin}>
              <LinkedinIcon /> LinkedIn <ArrowUpRight size={14} />
            </a>
            <a href={profile.cv[lang]} download>
              <ArrowDownToLine size={16} />
              {t('Download CV')}
            </a>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  )
}
