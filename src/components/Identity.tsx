import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

export function Mark({ size = 27 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 40 40" fill="none">
      <path d="M3 34 19.6 5h5.8L39 34h-8.1l-4.4-9.3H15L9.7 34H3Z" fill="currentColor" />
      <path d="m18.3 19.1 4.4-7.8 3.6 7.8h-8Z" fill="var(--mark-cut, #03060d)" />
      <path d="M15 28h9l-3 6h-9.4l3.4-6Z" fill="var(--cyan, #00d4ff)" />
    </svg>
  )
}
export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="AKIRA · Adam Zahraoui">
      <Mark />
      <span>
        AKIRA<span className="brand-dot">.</span>
      </span>
    </Link>
  )
}
export function Label({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <span />
      {children}
    </div>
  )
}
export function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="text-link" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={16} />
    </a>
  )
}
