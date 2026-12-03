import { useRef } from 'react'
import { FiArrowUp, FiArrowUpRight, FiGithub, FiLinkedin, FiMail } from 'react-icons/fi'
import { SiLeetcode } from 'react-icons/si'
import { gsap, ScrollTrigger, SplitText, useGSAP } from '../lib/gsap'
import { scrollToTarget } from '../lib/scroll'
import { profile, socials } from '../data/portfolio'
import Magnetic from '../components/Magnetic'
import './Contact.css'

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
