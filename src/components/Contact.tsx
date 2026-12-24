import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { GithubIcon, LinkedinIcon, type IconProps } from './BrandIcons'
import { portfolio } from '../data/portfolio'
import { Reveal } from './Reveal'
import { Section } from './Section'

function MailIcon({ size = 18, className, 'aria-hidden': hidden = 'true' }: IconProps): ReactNode {
  return <Mail size={size} className={className} aria-hidden={hidden} />
}

function ArrowIcon({ size = 15, className, 'aria-hidden': hidden = 'true' }: IconProps): ReactNode {
  return <ArrowUpRight size={size} className={className} aria-hidden={hidden} />
}

const icons: Record<string, (props: IconProps) => ReactNode> = {
  GitHub: GithubIcon,
  LinkedIn: LinkedinIcon,
  Email: MailIcon,
}

function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  const copy = async () => {
    if (!navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 font-mono text-xs text-muted transition-colors hover:border-accent hover:text-accent"
    >
      {copied ? (
        <Check size={14} aria-hidden="true" />
      ) : (
        <Copy size={14} aria-hidden="true" />
      )}
      <span aria-live="polite">
        {copied ? 'Email copied to clipboard' : 'Copy email address'}
      </span>
    </button>
  )
}

export function Contact() {
  const { contact } = portfolio
  const email = contact.links
    .find((link) => link.href.startsWith('mailto:'))
    ?.href.replace(/^mailto:/, '').split('?')[0]

  return (
    <Section
      id="contact"
      index="07"
      eyebrow="Contact"
      heading={contact.heading}
      intro={contact.intro}
    >
      <div className="grid gap-4 sm:grid-cols-3" aria-label="Contact methods">
        {contact.links.map((link, index) => {
          const Icon = icons[link.label] ?? ArrowIcon
          const isExternal = !link.href.startsWith('mailto:')

          return (
            <Reveal key={link.label} delay={index * 70}>
              <a
                href={link.href}
                {...(isExternal ? { target: '_blank', rel: 'me noreferrer noopener' } : {})}
                className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface-2 text-accent transition-colors group-hover:border-accent">
                  <Icon size={18} />
                </span>
                <span className="mt-4 flex items-center gap-1.5 text-base font-semibold text-ink">
                  {link.label}
                  <ArrowUpRight
                    size={15}
                    aria-hidden="true"
                    className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                  />
                  {isExternal ? <span className="sr-only"> (opens in a new tab)</span> : null}
                </span>
                <span className="mt-1.5 text-sm leading-relaxed text-muted">
                  {link.description}
                </span>
              </a>
            </Reveal>
          )
        })}
      </div>

      {email ? (
        <div className="mt-4 flex justify-center">
          <CopyEmailButton email={email} />
        </div>
      ) : null}
    </Section>
  )
}
