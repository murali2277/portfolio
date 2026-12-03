import { useRef, useState } from 'react'
import { FiArrowUpRight, FiGithub } from 'react-icons/fi'
import { gsap, useGSAP, MQ } from '../lib/gsap'
import { projects } from '../data/portfolio'
import './Projects.css'

const pad = (n) => String(n).padStart(2, '0')

function ProjectCard({ project, index }) {
  const { title, kind, year, description, tags, image, live, code } = project
  return (
    <article className="pcard" data-cursor={live ? 'Visit' : undefined}>
      <a
        className="pcard__media"
        href={live || code}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open ${title}`}
        tabIndex={-1}
      >
        {image ? (
          <img className="pcard__img" src={image} alt={`${title} screenshot`} loading="lazy" />
        ) : (
          <div className="pcard__img pcard__art" aria-hidden="true">
            <span>{title}</span>
          </div>
        )}
        <span className="pcard__num">{pad(index + 1)}</span>
      </a>

      <div className="pcard__body">
        <div className="pcard__top mono">
          <span>{kind}</span>
          <span>{year}</span>
        </div>
        <h3 className="pcard__title">{title}</h3>
        <p className="pcard__desc">{description}</p>
        <ul className="pcard__tags">
          {tags.map((t) => (
            <li className="tag" key={t}>
              {t}
            </li>
          ))}
        </ul>
        <div className="pcard__links">
          {live && (
            <a href={live} target="_blank" rel="noreferrer">
              Live site <FiArrowUpRight />
            </a>
          )}
          {code && (
            <a href={code} target="_blank" rel="noreferrer">
              <FiGithub /> Source
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  const root = useRef(null)
  const [current, setCurrent] = useState(1)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MQ.desktop, () => {
        const track = root.current.querySelector('.work__track')
        const distance = () => track.scrollWidth - window.innerWidth
        const cards = gsap.utils.toArray('.pcard')

        // Skew the cards with scroll speed, then let them settle back.
        const skew = { v: 0 }
        const setSkew = gsap.quickSetter(cards, 'skewX', 'deg')
        const clamp = gsap.utils.clamp(-6, 6)

        const scroller = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '.work__pin',
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              gsap.set('.work__bar-fill', { scaleX: self.progress })
              setCurrent(Math.min(projects.length, Math.max(1, Math.round(self.progress * (projects.length - 1)) + 1)))
              const v = clamp(self.getVelocity() / -350)
              if (Math.abs(v) > Math.abs(skew.v)) {
                skew.v = v
                gsap.to(skew, { v: 0, duration: 0.8, ease: 'power3', overwrite: true, onUpdate: () => setSkew(skew.v) })
              }
            },
          },
        })

        // Each card's image drifts inside its frame as the card crosses the screen.
        cards.forEach((card) => {
          gsap.fromTo(
            card.querySelector('.pcard__img'),
            { xPercent: -10, scale: 1.2 },
            {
              xPercent: 10,
              scale: 1.2,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                containerAnimation: scroller,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          )
          gsap.from(card.querySelectorAll('.pcard__body > *'), {
            y: 30,
            opacity: 0,
            stagger: 0.06,
            duration: 0.8,
            scrollTrigger: { trigger: card, containerAnimation: scroller, start: 'left 85%' },
          })
        })

        gsap.from('.work__intro > *', {
          y: 50,
          opacity: 0,
          stagger: 0.1,
          duration: 1,
          scrollTrigger: { trigger: '.work__pin', start: 'top 70%' },
        })
      })

      mm.add(MQ.mobile, () => {
        gsap.utils.toArray('.pcard, .work__intro, .work__outro').forEach((el) => {
          gsap.from(el, { y: 60, opacity: 0, duration: 1, scrollTrigger: { trigger: el, start: 'top 88%' } })
        })
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section id="work" className="work" ref={root}>
      <div className="work__pin">
        <div className="work__track">
          <div className="work__intro">
            <p className="mono work__label">
              <span className="accent">(04)</span> Selected work
            </p>
            <h2 className="work__title">
              Things I&apos;ve <em>built.</em>
            </h2>
            <p className="work__lede">
              Real-time platforms, deployment tooling, robotics dashboards and security tools. Keep scrolling to move
              through them.
            </p>
            <span className="work__hint mono" aria-hidden="true">
              Scroll <span className="work__hint-line" />
            </span>
          </div>

          {projects.map((p, i) => (
            <ProjectCard key={p.title} project={p} index={i} />
          ))}

          <a className="work__outro" href="https://github.com/murali2277" target="_blank" rel="noreferrer">
            <span className="mono">More on GitHub</span>
            <span className="work__outro-title">
              See all repositories <FiArrowUpRight />
            </span>
          </a>
        </div>

        <div className="work__hud container mono" aria-hidden="true">
          <span>
            {pad(current)} / {pad(projects.length)}
          </span>
          <span className="work__bar">
            <span className="work__bar-fill" />
          </span>
        </div>
      </div>
    </section>
  )
}
