import { useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import './Loader.css'

const PANELS = 5
const WORD = 'BUILDWITHMK'

export default function Loader({ onComplete }) {
  const root = useRef(null)
  const countRef = useRef(null)
  const [done, setDone] = useState(false)

  useGSAP(
    () => {
      const counter = { v: 0 }
      const tl = gsap.timeline({ onComplete: () => setDone(true) })

      tl.from('.loader__char', { yPercent: 110, stagger: 0.04, duration: 0.8, ease: 'power4.out' }, 0.1)
        .to(
          counter,
          {
            v: 100,
            duration: 1.9,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (countRef.current) countRef.current.textContent = String(Math.round(counter.v)).padStart(3, '0')
            },
          },
          0,
        )
        .to('.loader__bar-fill', { scaleX: 1, duration: 1.9, ease: 'power2.inOut' }, 0)
        .to('.loader__char', { yPercent: -110, stagger: 0.025, duration: 0.5, ease: 'power3.in' }, '>-0.1')
        .to('.loader__meta', { opacity: 0, duration: 0.3 }, '<')
        // Start the hero intro while the curtain lifts, so the two overlap.
        .add(() => onComplete(), '>-0.05')
        .to('.loader__panel', { yPercent: -100, stagger: 0.07, duration: 1, ease: 'power4.inOut' }, '<')

      if (prefersReducedMotion()) tl.timeScale(4)
    },
    { scope: root },
  )

  if (done) return null

  return (
    <div className="loader" ref={root} aria-hidden="true">
      <div className="loader__panels">
        {Array.from({ length: PANELS }, (_, i) => (
          <span className="loader__panel" key={i} />
        ))}
      </div>
      <div className="loader__content">
        <div className="loader__word">
          {WORD.split('').map((c, i) => (
            <span className="loader__mask" key={i}>
              <span className={`loader__char${i >= 9 ? ' accent' : ''}`}>{c}</span>
            </span>
          ))}
        </div>
        <div className="loader__meta">
          <span className="mono">Loading portfolio</span>
          <span className="loader__count" ref={countRef}>
            000
          </span>
        </div>
        <div className="loader__bar loader__meta">
          <span className="loader__bar-fill" />
        </div>
      </div>
    </div>
  )
}
