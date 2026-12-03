import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { education } from '../data/portfolio'
import SectionHeading from '../components/SectionHeading'
import GitHubActivity from '../components/GitHubActivity'
import './Education.css'

export default function Education() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.utils.toArray('.edu__row').forEach((row) => {
        gsap
          .timeline({ scrollTrigger: { trigger: row, start: 'top 88%' } })
          .from(row.querySelector('.edu__line'), { scaleX: 0, duration: 1.2, ease: 'power3.inOut' })
          .from(row.querySelectorAll('.edu__cell'), { yPercent: 60, opacity: 0, stagger: 0.07, duration: 0.8 }, '<0.3')
      })
    },
    { scope: root },
  )

  return (
    <section id="education" className="section edu" ref={root}>
      <div className="container">
        <SectionHeading index="05" label="Education & activity">
          Still <em>learning,</em> on the record.
        </SectionHeading>

        {education.map((e) => (
          <div className="edu__row" key={e.school}>
            <i className="edu__line" aria-hidden="true" />
            <span className="edu__cell edu__period mono">{e.period}</span>
            <div className="edu__cell edu__main">
              <p className="edu__title">{e.school}</p>
              <p className="edu__sub">
                {e.degree} · {e.place}
              </p>
            </div>
            <span className="edu__cell edu__score">{e.detail}</span>
          </div>
        ))}

        <GitHubActivity />
      </div>
    </section>
  )
}
