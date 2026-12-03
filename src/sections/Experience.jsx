import { useRef } from 'react'
import { gsap, useGSAP, MQ } from '../lib/gsap'
import { experience } from '../data/portfolio'
import SectionHeading from '../components/SectionHeading'
import './Experience.css'

export default function Experience() {
  const root = useRef(null)

  useGSAP(
    () => {
      // The rail fills as you read down the timeline.
      gsap.fromTo(
        '.exp__rail-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.exp__list', start: 'top 60%', end: 'bottom 60%', scrub: 0.6 },
        },
      )

      gsap.utils.toArray('.exp__item').forEach((item) => {
        const trigger = { trigger: item, start: 'top 72%' }

        gsap
          .timeline({ scrollTrigger: trigger })
          .from(item.querySelector('.exp__node'), { scale: 0, duration: 0.6, ease: 'back.out(3)' })
          .from(item.querySelectorAll('.exp__meta > *'), { y: 40, opacity: 0, stagger: 0.08, duration: 0.9 }, '<0.1')
          .from(
            item.querySelectorAll('.exp__point'),
            { x: 60, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out' },
            '<0.2',
          )
          .from(item.querySelectorAll('.exp__tags .tag'), { y: 16, opacity: 0, stagger: 0.05, duration: 0.5 }, '-=0.5')

        // Oversized company name slides sideways behind the card.
        gsap.fromTo(
          item.querySelector('.exp__ghost'),
          { xPercent: 12 },
          {
            xPercent: -22,
            ease: 'none',
            scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })

      // On wide screens, the travelling dot rides the rail with the scroll.
      const mm = gsap.matchMedia()
      mm.add(MQ.desktop, () => {
        gsap.fromTo(
          '.exp__comet',
          { top: '0%' },
          {
            top: '100%',
            ease: 'none',
            scrollTrigger: { trigger: '.exp__list', start: 'top 60%', end: 'bottom 60%', scrub: 0.6 },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section id="experience" className="section exp" ref={root}>
      <div className="container">
        <SectionHeading index="02" label="Experience">
          Where I&apos;ve been <em>shipping.</em>
        </SectionHeading>

        <div className="exp__list">
          <div className="exp__rail" aria-hidden="true">
            <span className="exp__rail-fill" />
            <span className="exp__comet" />
          </div>

          {experience.map((job, i) => (
            <article className="exp__item" key={job.company}>
              <span className="exp__ghost" aria-hidden="true">
                {job.company}
              </span>
              <span className="exp__node" aria-hidden="true" />

              <div className="exp__meta">
                <p className="exp__period mono">
                  {job.period}
                  {job.current && <span className="exp__now">Now</span>}
                </p>
                <h3 className="exp__company">{job.company}</h3>
                <p className="exp__role">{job.role}</p>
                <ul className="exp__highlights">
                  {job.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>

              <div className="exp__body">
                <ol className="exp__points">
                  {job.points.map((p, j) => (
                    <li className="exp__point" key={j}>
                      <span className="mono exp__pnum">
                        {String(i + 1).padStart(2, '0')}.{j + 1}
                      </span>
                      <p>{p}</p>
                    </li>
                  ))}
                </ol>
                <ul className="exp__tags">
                  {job.tags.map((t) => (
                    <li className="tag" key={t}>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
