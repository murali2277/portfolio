import { useEffect, useRef, useState } from 'react'
import { FiArrowDown, FiArrowUpRight } from 'react-icons/fi'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { scrollToTarget } from '../lib/scroll'
import { profile } from '../data/portfolio'
import Magnetic from '../components/Magnetic'
import HeroField from '../components/HeroField'
import './Hero.css'

// Resting and "hot" (near the cursor) values for the variable font axes.
const REST = { wght: 800, wdth: 100 }
const HOT = { wght: 230, wdth: 75 }

function useLocalTime() {
  const format = () =>
    new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }).format(new Date())
  const [time, setTime] = useState(format)
  useEffect(() => {
    const id = setInterval(() => setTime(format()), 15000)
    return () => clearInterval(id)
  }, [])
  return time
}

export default function Hero({ ready }) {
  const root = useRef(null)
  const intro = useRef(null)
  const time = useLocalTime()

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      const title = root.current.querySelector('.hero__title')
      const lines = gsap.utils.toArray('.hero__line')
      const split = SplitText.create(lines, { type: 'chars', mask: 'chars', charsClass: 'hchar' })
      const chars = split.chars
      const outlineChars = chars.filter((c) => c.closest('.hero__line--2'))
      gsap.set(chars, { '--wght': REST.wght, '--wdth': REST.wdth, '--hot': 0 })

      // ---------- Letter field: letters near a point thin out, condense, light up and lift ----------
      let live = false
      let pointerInside = false
      let centers = []
      let sweepTween = null
      let idleCall = null

      const ease = (t) => t * t * (3 - 2 * t)
      const setters = chars.map((c) => ({
        wght: gsap.quickTo(c, '--wght', { duration: 0.7, ease: 'power3' }),
        wdth: gsap.quickTo(c, '--wdth', { duration: 0.7, ease: 'power3' }),
        hot: gsap.quickTo(c, '--hot', { duration: 0.5, ease: 'power2' }),
        y: gsap.quickTo(c, 'y', { duration: 0.7, ease: 'power3' }),
      }))

      // Char centres relative to their line, measured at rest so the effect doesn't chase itself.
      const measure = () => {
        centers = chars.map((c) => {
          const line = c.closest('.hero__line')
          const lr = line.getBoundingClientRect()
          const r = c.getBoundingClientRect()
          return { line, x: r.left + r.width / 2 - lr.left, y: r.top + r.height / 2 - lr.top }
        })
      }

      // px/py in viewport coordinates; py === null means "only horizontal distance counts".
      const applyField = (px, py) => {
        const fs = parseFloat(getComputedStyle(title).fontSize)
        const reach = fs * 1.15
        const rects = new Map(lines.map((l) => [l, l.getBoundingClientRect()]))
        chars.forEach((c, i) => {
          const { line, x, y } = centers[i]
          const lr = rects.get(line)
          const dx = px - (lr.left + x)
          const dy = py === null ? 0 : py - (lr.top + y)
          const t = ease(Math.max(0, 1 - Math.hypot(dx, dy) / reach))
          const s = setters[i]
          s.wght(REST.wght + (HOT.wght - REST.wght) * t)
          s.wdth(REST.wdth + (HOT.wdth - REST.wdth) * t)
          s.hot(t)
          s.y(-t * fs * 0.07)
        })
      }

      const resetField = () =>
        setters.forEach((s) => {
          s.wght(REST.wght)
          s.wdth(REST.wdth)
          s.hot(0)
          s.y(0)
        })

      // A wave of weight that sweeps across the name while nobody is hovering.
      const sweep = () => {
        if (!live || pointerInside) return scheduleSweep()
        const r = title.getBoundingClientRect()
        if (r.bottom < 0) return scheduleSweep()
        const p = { x: r.left - 250 }
        sweepTween = gsap.to(p, {
          x: r.right + 250,
          duration: 2.2,
          ease: 'sine.inOut',
          onUpdate: () => !pointerInside && applyField(p.x, null),
          onComplete: () => {
            if (!pointerInside) resetField()
            scheduleSweep()
          },
        })
      }
      const scheduleSweep = () => {
        idleCall = gsap.delayedCall(5.5, sweep)
      }

      // ---------- Intro ----------
      intro.current = gsap
        .timeline({
          paused: true,
          defaults: { ease: 'power4.out' },
          onComplete: () => {
            // Let lifted letters poke out of their masks once they've arrived.
            gsap.set(split.masks, { overflow: 'visible' })
            measure()
            live = true
            if (!reduced) sweep()
          },
        })
        .from(chars, {
          yPercent: 120,
          rotateX: -95,
          transformPerspective: 700,
          transformOrigin: '50% 100%',
          '--wght': 200,
          '--wdth': 75,
          duration: 1.5,
          stagger: 0.045,
        })
        // "KUMAR S" lands filled in lime, then drains to an outline.
        .fromTo(
          outlineChars,
          { '--hot': 1 },
          { '--hot': 0, duration: 1.1, stagger: 0.06, ease: 'power2.inOut' },
          0.9,
        )
        .from('.hero__glow', { scale: 0.4, opacity: 0, duration: 2.2, ease: 'power2.out' }, 0)
        .from('.hero__field', { opacity: 0, duration: 1.6, ease: 'power1.out' }, 0)
        .from('.hero__rule', { scaleX: 0, duration: 1.4, ease: 'power3.inOut' }, 0.5)
        .from(
          '.hero__fade',
          { y: 36, opacity: 0, filter: 'blur(10px)', duration: 1.1, stagger: 0.12, clearProps: 'filter' },
          0.7,
        )

      // Cycle the role words in the line under the name.
      const words = gsap.utils.toArray('.hero__role')
      if (words.length > 1 && !reduced) {
        gsap.set(words.slice(1), { yPercent: 110, opacity: 0 })
        const cycle = gsap.timeline({ repeat: -1, delay: 3 })
        words.forEach((word, i) => {
          const next = words[(i + 1) % words.length]
          cycle
            .to(word, { yPercent: -110, opacity: 0, rotateX: 60, duration: 0.6, ease: 'power3.in' }, '+=1.8')
            .fromTo(
              next,
              { yPercent: 110, opacity: 0, rotateX: -60 },
              { yPercent: 0, opacity: 1, rotateX: 0, duration: 0.7, ease: 'power3.out' },
              '<0.3',
            )
        })
      }

      // ---------- Scroll out: the two lines drift apart while the hero fades ----------
      const out = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.hero__line--1', { xPercent: -12, ease: 'none', scrollTrigger: out })
      gsap.to('.hero__line--2', { xPercent: 10, ease: 'none', scrollTrigger: out })
      gsap.to('.hero__inner', { yPercent: -18, opacity: 0.15, ease: 'none', scrollTrigger: out })
      gsap.to('.hero__glow', { yPercent: 40, scale: 1.3, ease: 'none', scrollTrigger: out })

      // ---------- Pointer: letter field, title tilt, glow follow ----------
      const glowX = gsap.quickTo('.hero__glow-follow', 'x', { duration: 1.6, ease: 'power3' })
      const glowY = gsap.quickTo('.hero__glow-follow', 'y', { duration: 1.6, ease: 'power3' })
      const tiltX = gsap.quickTo(title, 'rotationX', { duration: 1.2, ease: 'power3' })
      const tiltY = gsap.quickTo(title, 'rotationY', { duration: 1.2, ease: 'power3' })
      gsap.set(title, { transformPerspective: 1400 })

      const hero = root.current
      const onMove = (e) => {
        const nx = e.clientX / window.innerWidth - 0.5
        const ny = e.clientY / window.innerHeight - 0.5
        glowX(nx * 180)
        glowY(ny * 120)
        if (reduced) return
        tiltY(nx * 7)
        tiltX(-ny * 5)
        if (!live) return
        pointerInside = true
        sweepTween?.kill()
        applyField(e.clientX, e.clientY)
      }
      const onLeave = () => {
        pointerInside = false
        tiltX(0)
        tiltY(0)
        if (live) resetField()
      }
      const onResize = () => live && measure()

      hero.addEventListener('pointermove', onMove)
      hero.addEventListener('pointerleave', onLeave)
      window.addEventListener('resize', onResize)
      return () => {
        hero.removeEventListener('pointermove', onMove)
        hero.removeEventListener('pointerleave', onLeave)
        window.removeEventListener('resize', onResize)
        sweepTween?.kill()
        idleCall?.kill()
      }
    },
    { scope: root },
  )

  useEffect(() => {
    if (ready) intro.current?.play()
  }, [ready])

  return (
    <section id="home" className="hero" ref={root}>
      {/* Outline for "KUMAR S". text-stroke would trace the variable font's overlapping
          contours, so instead draw a ring just outside each letter's filled shape. */}
      <svg className="hero__defs" aria-hidden="true" focusable="false">
        <filter id="hero-outline" x="-5%" y="-10%" width="110%" height="120%" colorInterpolationFilters="sRGB">
          {/* The letters are almost transparent at rest: boost their alpha to get a solid silhouette. */}
          <feComponentTransfer in="SourceAlpha" result="solid">
            <feFuncA type="linear" slope="60" />
          </feComponentTransfer>
          <feMorphology in="solid" operator="dilate" radius="1.4" result="thick" />
          <feComposite in="thick" in2="solid" operator="out" result="ring" />
          <feFlood floodColor="#f0efe9" />
          <feComposite in2="ring" operator="in" result="outline" />
          <feMerge>
            <feMergeNode in="outline" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>
      <HeroField ready={ready} />
      <div className="hero__glow" aria-hidden="true">
        <div className="hero__glow-follow">
          <span className="hero__orb hero__orb--a" />
          <span className="hero__orb hero__orb--b" />
        </div>
      </div>

      <div className="container hero__inner">
        <h1 className="hero__title" aria-label={profile.name}>
          <span className="hero__line hero__line--1" aria-hidden="true">
            {profile.firstName}
          </span>
          <span className="hero__line hero__line--2" aria-hidden="true">
            {profile.lastName}
          </span>
        </h1>

        <i className="hero__rule" aria-hidden="true" />

        <div className="hero__bottom">
          <p className="hero__lead hero__fade">
            {profile.role} building{' '}
            <span className="hero__roles">
              {profile.roles.map((r) => (
                <span className="hero__role" key={r}>
                  {r}
                </span>
              ))}
            </span>
            <br />
            that make it to production.
          </p>

          <div className="hero__ctas hero__fade">
            <Magnetic>
              <a
                href="#work"
                className="btn btn--primary"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToTarget('#work')
                }}
              >
                See my work <FiArrowUpRight />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#contact"
                className="btn btn--ghost"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToTarget('#contact')
                }}
              >
                Get in touch
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <div className="container hero__meta hero__fade">
        <span className="mono">
          {profile.location} · {time} IST
        </span>
        <button className="hero__scroll mono" onClick={() => scrollToTarget('#about')}>
          Scroll <FiArrowDown />
        </button>
      </div>
    </section>
  )
}
