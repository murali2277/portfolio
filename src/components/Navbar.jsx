import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { scrollToTarget } from '../lib/scroll'
import { navLinks, socials } from '../data/portfolio'
import './Navbar.css'

export default function Navbar({ ready }) {
  const root = useRef(null)
  const menuTl = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const openRef = useRef(open)
  openRef.current = open

  useGSAP(
    () => {
      // Progress line across the top of the page.
      gsap.to('.nav__progress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.3, refreshPriority: -1 },
      })

      // Hide while scrolling down, reveal on scroll up.
      ScrollTrigger.create({
        start: 'top -140',
        end: 'max',
        refreshPriority: -1,
        onUpdate: (self) => {
          if (openRef.current) return
          gsap.to('.nav__bar', { yPercent: self.direction === 1 ? -120 : 0, duration: 0.45, overwrite: 'auto' })
        },
      })

      // Highlight the link for the section in the middle of the viewport.
      navLinks.forEach(({ id }) => {
        ScrollTrigger.create({
          // Sections live outside this component's scope, so pass the element itself.
          trigger: document.getElementById(id),
          start: 'top 50%',
          end: 'bottom 50%',
          refreshPriority: -1,
          onToggle: (self) => {
            if (self.isActive) setActive(id)
            else if (self.direction === -1 && id === navLinks[0].id) setActive('')
          },
        })
      })

      // Full-screen menu used on small screens.
      menuTl.current = gsap
        .timeline({ paused: true })
        .set('.nav__menu', { visibility: 'visible' })
        .fromTo('.nav__menu', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'power4.inOut' })
        .from('.nav__menu-link', { yPercent: 120, stagger: 0.06, duration: 0.7, ease: 'power4.out' }, '-=0.25')
        .from('.nav__menu-foot', { opacity: 0, y: 10, duration: 0.4 }, '-=0.4')
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!ready) return
      gsap.from('.nav__bar > *', { y: -30, opacity: 0, stagger: 0.08, duration: 0.9, delay: 0.5 })
    },
    { scope: root, dependencies: [ready] },
  )

  useEffect(() => {
    if (!menuTl.current) return
    if (open) {
      gsap.to('.nav__bar', { yPercent: 0, duration: 0.3 })
      menuTl.current.timeScale(1).play()
    } else {
      menuTl.current.timeScale(1.6).reverse()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (e, id) => {
    e.preventDefault()
    setOpen(false)
    scrollToTarget(id ? `#${id}` : 0)
  }

  return (
    <header className={`nav${open ? ' is-open' : ''}`} ref={root}>
      <div className="nav__bar">
        <a href="#home" className="nav__logo" onClick={(e) => go(e)} aria-label="Back to top">
          MK
        </a>

        <nav aria-label="Primary" className="nav__links">
          {navLinks.map(({ id, label }, i) => (
            <a key={id} href={`#${id}`} onClick={(e) => go(e, id)} className={active === id ? 'is-active' : ''}>
              <span className="mono nav__num">0{i + 1}</span>
              {label}
            </a>
          ))}
        </nav>


        <button
          className="nav__toggle"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          <span />
          <span />
        </button>
        <span className="nav__progress" aria-hidden="true" />
      </div>

      <div className="nav__menu" id="mobile-menu" aria-hidden={!open}>
        <nav aria-label="Mobile">
          {navLinks.map(({ id, label }, i) => (
            <div className="nav__menu-mask" key={id}>
              <a href={`#${id}`} className="nav__menu-link" onClick={(e) => go(e, id)} tabIndex={open ? 0 : -1}>
                <span className="mono">0{i + 1}</span>
                {label}
              </a>
            </div>
          ))}
        </nav>
        <div className="nav__menu-foot">
          {socials.slice(0, 3).map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </header>
  )
}
