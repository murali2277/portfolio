import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import './Cursor.css'

// A dot that tracks the pointer and a ring that trails it. The ring grows over
// links and shows a label for elements with data-cursor="Label".
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const [label, setLabel] = useState('')
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine) and (hover: hover)').matches,
  )

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add('has-cursor')

    gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50 })
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3' })

    let placed = false
    const onMove = (e) => {
      // Jump straight to the first pointer position instead of flying in from the corner.
      if (!placed) {
        placed = true
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY })
      }
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      root.classList.add('cursor-visible')
    }
    const onOver = (e) => {
      const target = e.target.closest?.('a, button, [data-cursor]')
      ring.current?.classList.toggle('is-hover', Boolean(target))
      const text = target?.getAttribute('data-cursor') || ''
      setLabel(text)
      ring.current?.classList.toggle('has-label', Boolean(text))
    }
    const onLeave = () => root.classList.remove('cursor-visible')

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerover', onOver)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerleave', onLeave)
      root.classList.remove('has-cursor', 'cursor-visible')
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div className="cursor-ring" ref={ring} aria-hidden="true">
        <span className="cursor-label">{label}</span>
      </div>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  )
}
