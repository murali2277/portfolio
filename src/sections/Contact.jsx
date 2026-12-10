import { lazy, Suspense, useRef } from 'react'
import { FiArrowUp, FiArrowUpRight, FiGithub, FiLinkedin, FiMail } from 'react-icons/fi'
import { SiLeetcode } from 'react-icons/si'
import { gsap, ScrollTrigger, SplitText, useGSAP } from '../lib/gsap'
import { scrollToTarget } from '../lib/scroll'
import { profile, socials } from '../data/portfolio'
import Magnetic from '../components/Magnetic'
import ErrorBoundary from '../components/ErrorBoundary'
import './Contact.css'

// three.js lives in its own chunk; the envelope only loads with this section.
const WaxEnvelope = lazy(() => import('../components/WaxEnvelope'))

const LETTER = {
  heading: "Let's build",
  subheading: 'AN OPEN INVITATION FROM',
  names: profile.name,
  date: profile.role,
  time: 'mobile · web · AI · cloud',
  venue: profile.location.toUpperCase(),
  address: profile.email,
  note: 'Open to SDE roles',
  reply: profile.site.replace('https://', ''),
  outside: 'Open me',
  seal: 'MK',
}

// Dark envelope with a lime liner and seal, to sit in the site palette.
const ENVELOPE_COLORS = {
  envelope: '#1c1c22',
  envelopeShade: '#101014',
  linerBg: '#121216',
  linerInk: '#d4ff3f',
  paper: '#f4f3ee',
  ink: '#16161a',
  accent: '#6f8a12',
  script: '#16161a',
  muted: '#8a8a8f',
  outsideInk: '#16161a',
  seal: '#b8e02a',
}

const ICONS = { github: FiGithub, linkedin: FiLinkedin, code: SiLeetcode, mail: FiMail }
const MARQUEE = ["Let's build something", 'Open to SDE roles', 'Mobile · Web · AI · Cloud']

export default function Contact() {
  const root = useRef(null)

  useGSAP(
    () => {
      // Endless marquee. Scrolling speeds it up and flips its direction.
      const loop = gsap.to('.marquee__track', { xPercent: -50, ease: 'none', duration: 28, repeat: -1 })
      let settle
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const dir = self.direction
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 6)
          gsap.to(loop, { timeScale: boost * dir, duration: 0.25, overwrite: true })
          settle?.kill()
          settle = gsap.delayedCall(0.3, () => gsap.to(loop, { timeScale: dir, duration: 1.2, overwrite: true }))
        },
      })

      const trigger = { trigger: '.contact__inner', start: 'top 75%' }
      SplitText.create('.contact__title', {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, { yPercent: 110, stagger: 0.1, duration: 1.2, ease: 'power4.out', scrollTrigger: trigger }),
      })
      gsap.from('.contact__label, .contact__email-wrap', { y: 30, opacity: 0, stagger: 0.12, scrollTrigger: trigger })
      gsap.from('.contact__envelope', {
        y: 80,
        rotate: 4,
        opacity: 0,
        duration: 1.4,
        ease: 'power4.out',
        scrollTrigger: { trigger: '.contact__envelope', start: 'top 85%' },
      })
      gsap.from('.contact__social', {
        y: 40,
        opacity: 0,
        stagger: 0.08,
        duration: 0.9,
        scrollTrigger: { trigger: '.contact__socials', start: 'top 90%' },
      })
    },
    { scope: root },
  )

  const row = (
    <span className="marquee__group">
      {MARQUEE.map((t) => (
        <span key={t}>
          {t}
          <i className="marquee__star" aria-hidden="true">
            ✦
          </i>
        </span>
      ))}
    </span>
  )

  return (
    <section id="contact" className="contact" ref={root}>
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {row}
          {row}
        </div>
      </div>

      <div className="container contact__inner">
        <div className="contact__top">
          <div className="contact__intro">
            <p className="contact__label mono">
              <span className="accent">(06)</span> Contact
            </p>
            <h2 className="contact__title">
              Got a product that needs shipping? <em>Let&apos;s talk.</em>
            </h2>

            <div className="contact__email-wrap">
              <Magnetic strength={0.2}>
                <a className="contact__email" href={`mailto:${profile.email}`} data-cursor="Say hi">
                  {profile.email}
                  <FiArrowUpRight />
                </a>
              </Magnetic>
            </div>
          </div>

          <div className="contact__envelope">
            <ErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <WaxEnvelope
                  letter={LETTER}
                  look="custom"
                  colors={ENVELOPE_COLORS}
                  envelope={{ pattern: 'dots', ornament: 'star' }}
                  background="transparent"
                  scale={125}
                  advanced={{ shadow: 0 }}
                  style={{ height: 'auto' }}
                />
              </Suspense>
            </ErrorBoundary>
            <p className="contact__envelope-hint mono">Tap to open · drag to pull</p>
          </div>
        </div>

        <ul className="contact__socials">
          {socials
            .filter((s) => s.icon !== 'mail')
            .map((s) => {
              const Icon = ICONS[s.icon]
              return (
                <li key={s.label} className="contact__social">
                  <a href={s.href} target="_blank" rel="noreferrer">
                    <Icon className="contact__icon" />
                    <span className="contact__social-name">{s.label}</span>
                    <span className="contact__social-handle mono">{s.handle}</span>
                    <FiArrowUpRight className="contact__social-arrow" />
                  </a>
                </li>
              )
            })}
        </ul>
      </div>

      <footer className="footer container">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <button className="footer__top" onClick={() => scrollToTarget(0, { duration: 2 })}>
          Back to top <FiArrowUp />
        </button>
      </footer>
    </section>
  )
}
