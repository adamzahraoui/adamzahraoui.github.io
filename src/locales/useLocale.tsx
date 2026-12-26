import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { messages } from './messages'
import type { MessageKey } from './messages'
import type { Locale } from '../data/portfolio'

const Context = createContext<{
  lang: Locale
  setLang: (lang: Locale) => void
  t: (key: MessageKey) => string
} | null>(null)
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Locale>(() => {
    try {
      return localStorage.getItem('akira-language') === 'fr' ? 'fr' : 'en'
    } catch {
      return 'en'
    }
  })
  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('akira-language', lang)
    } catch {
      /* storage is optional */
    }
  }, [lang])
  return (
    <Context.Provider value={{ lang, setLang, t: (key) => (lang === 'fr' ? messages[key] : key) }}>
      {children}
    </Context.Provider>
  )
}
export function useLocale() {
  const value = useContext(Context)
  if (!value) throw new Error('LocaleProvider is required')
  return value
}
