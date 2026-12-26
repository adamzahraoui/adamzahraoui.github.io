import { useEffect, useRef } from 'react'
import { useMedia, useReduced } from '../lib/motion'

export function Cursor() {
  const fine = useMedia('(pointer: fine) and (hover: hover)')
  const reduced = useReduced()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const cursor = ref.current
    if (!fine || reduced || !cursor) return
    const label = cursor.querySelector('span')!
    let frame = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      visible = false
    let magnetic: HTMLElement | null = null
    function update() {
      x += (tx - x) * 0.23
      y += (ty - y) * 0.23
      cursor!.style.transform = `translate3d(${x}px,${y}px,0)`
      if (visible && (Math.abs(x - tx) > 0.12 || Math.abs(y - ty) > 0.12))
        frame = requestAnimationFrame(update)
      else frame = 0
    }
    function move(event: PointerEvent) {
      const target = event.target as HTMLElement
      const element = target.closest<HTMLElement>('[data-cursor]')
      if (event.pointerType !== 'mouse' || !element) {
        hide()
      } else {
        tx = event.clientX
        ty = event.clientY
        if (!visible) {
          x = tx
          y = ty
          visible = true
        }
        label.textContent = element.dataset.cursor || ''
        cursor!.dataset.visible = 'true'
        if (!frame) frame = requestAnimationFrame(update)
      }
      const button =
        event.pointerType === 'mouse' ? target.closest<HTMLElement>('.hero-buttons .primary') : null
      if (magnetic && magnetic !== button) magnetic.style.removeProperty('translate')
      magnetic = button
      if (button) {
        const rect = button.getBoundingClientRect()
        button.style.translate = `${(event.clientX - rect.left - rect.width / 2) * 0.1}px ${(event.clientY - rect.top - rect.height / 2) * 0.17}px`
      }
    }
    function hide() {
      visible = false
      cursor!.dataset.visible = 'false'
      cancelAnimationFrame(frame)
      frame = 0
    }
    function leave() {
      hide()
      magnetic?.style.removeProperty('translate')
      magnetic = null
    }
    function press() {
      cursor!.animate([{ scale: 0.86 }, { scale: 1 }], { duration: 220 })
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', press)
    window.addEventListener('scroll', leave, { passive: true })
    return () => {
      leave()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('scroll', leave)
    }
  }, [fine, reduced])
  return fine && !reduced ? (
    <div ref={ref} className="creative-cursor" aria-hidden="true">
      <i />
      <span />
    </div>
  ) : null
}
