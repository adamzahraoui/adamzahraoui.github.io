import { useEffect, useState } from 'react'
import { Mark } from './Identity'
import { useLocale } from '../locales/useLocale'
import { useReduced } from '../lib/motion'

function firstVisit() {
  try {
    return !sessionStorage.getItem('akira-intro')
  } catch {
    return false
  }
}

export function Intro() {
  const [show, setShow] = useState(() => firstVisit() && (import.meta.env.DEV || performance.now() < 1550))
  const reduced = useReduced()
  const { t } = useLocale()
  function dismiss() {
    try {
      sessionStorage.setItem('akira-intro', '1')
    } catch {
      /* storage is optional */
    }
    setShow(false)
  }
  useEffect(() => {
    if (!show || reduced) return
    const skip = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Tab') dismiss()
    }
    const timeout = window.setTimeout(dismiss, 1900)
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', dismiss, { once: true })
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', dismiss)
    }
  }, [show, reduced])
  if (reduced || !show) return null
  return (
    <div className="intro">
      <div className="intro-center" aria-hidden="true">
        <div className="intro-particles" />
        <div className="intro-line" />
        <div className="intro-mark">
          <Mark size={68} />
          <b>AKIRA</b>
          <span>{t('DIGITAL IDENTITY')}</span>
        </div>
      </div>
      <button onClick={dismiss}>
        {t('Skip intro')} <span aria-hidden="true">↗</span>
      </button>
    </div>
  )
}
