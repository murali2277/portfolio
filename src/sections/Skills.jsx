import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP, MQ } from '../lib/gsap'
import { scrollToTarget } from '../lib/scroll'
import { skillGroups } from '../data/portfolio'
import SectionHeading from '../components/SectionHeading'
import ErrorBoundary from '../components/ErrorBoundary'
import './Skills.css'

// three.js is the heaviest dependency, so it loads in its own chunk.
const SkillSphere = lazy(() => import('../three/SkillSphere'))

const N = skillGroups.length
const pad = (n) => String(n).padStart(2, '0')

function FlatCloud({ activeId }) {
  return (
    <div className="skills__flat">
      {skillGroups.flatMap((g) =>
        g.skills.map((s) => (
          <span key={s} className={`orb-label${g.id === activeId ? ' is-active' : ''}`} style={{ '--c': g.color }}>
            {s}
          </span>
        )),
      )}
    </div>
  )
}

export default function Skills() {
  const root = useRef(null)
  const stage = useRef(null)
  const pinTrigger = useRef(null)
  const progressRef = useRef(0)
  const activeRef = useRef(0)
  const [active, setActive] = useState(0)
  const [running, setRunning] = useState(false)
  const [interactive] = useState(() => window.matchMedia('(pointer: fine)').matches)
  const group = skillGroups[active]

  const activate = (i) => {
    if (i === activeRef.current) return
    activeRef.current = i
    setActive(i)
  }

  // Only render the WebGL scene while it is on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting), { rootMargin: '100px' })
    io.observe(stage.current)
    return () => io.disconnect()
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Desktop: pin the section and let scroll step through the groups.
      mm.add(MQ.desktop, () => {
        pinTrigger.current = ScrollTrigger.create({
          trigger: '.skills__pin',
          start: 'top top',
          end: () => `+=${window.innerHeight * N * 0.6}`,
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress
            activate(Math.min(N - 1, Math.floor(self.progress * N)))
            gsap.set('.skills__meter-fill', { scaleY: self.progress })
          },
        })
        return () => {
          pinTrigger.current = null
        }
      })

      // Small screens: no pin. Scroll only turns the sphere; tapping a tab picks the group.
      mm.add(MQ.mobile, () => {
        ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            progressRef.current = self.progress
          },
        })
      })

      gsap.from('.skills__stage-inner', {
        scale: 0.6,
        opacity: 0,
        rotate: -12,
        duration: 1.8,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 65%' },
      })
      gsap.from('.skills__tab', {
        y: 20,
        opacity: 0,
        stagger: 0.05,
        duration: 0.6,
        // End with the whole section (pin included) so the tabs stay put while the pin runs.
        scrollTrigger: { trigger: '.skills__tabs', start: 'top 88%', endTrigger: root.current, end: 'bottom top' },
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  // Each time the group changes, the new chips flip up into place.
  useGSAP(
    () => {
      gsap.fromTo(
        '.skills__detail-title',
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power4.out' },
      )
      gsap.fromTo(
        '.skills__chip',
        { y: 30, opacity: 0, rotateX: -75 },
        { y: 0, opacity: 1, rotateX: 0, stagger: 0.045, duration: 0.7, ease: 'back.out(1.6)', delay: 0.05 },
      )
      gsap.fromTo('.skills__note', { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.25 })
    },
    { scope: root, dependencies: [active] },
  )

  const select = (i) => {
    const st = pinTrigger.current
    if (st) {
      // Scroll to the middle of that group's slice of the pinned range.
      scrollToTarget(st.start + (st.end - st.start) * ((i + 0.5) / N), { duration: 1.2 })
    } else {
      activate(i)
    }
  }

  return (
    <section id="skills" className="skills" ref={root}>
      <div className="skills__pin">
        <div className="container skills__layout">
          <div className="skills__info">
            <SectionHeading index="03" label="Skills" className="skills__heading" endWith="#skills">
              The stack, <em>in orbit.</em>
            </SectionHeading>

            <div className="skills__tabs" role="tablist" aria-label="Skill groups">
              {skillGroups.map((g, i) => (
                <button
                  key={g.id}
                  role="tab"
                  id={`tab-${g.id}`}
                  aria-selected={i === active}
                  aria-controls="skills-panel"
                  className={`skills__tab${i === active ? ' is-active' : ''}`}
                  style={{ '--c': g.color }}
                  onClick={() => select(i)}
                >
                  {g.title}
                </button>
              ))}
            </div>

            <div
              className="skills__detail"
              key={group.id}
              id="skills-panel"
              role="tabpanel"
              aria-labelledby={`tab-${group.id}`}
              style={{ '--c': group.color }}
            >
              <div className="skills__detail-head">
                <span className="mono skills__count">
                  {pad(active + 1)} / {pad(N)}
                </span>
                <div className="skills__detail-mask">
                  <h3 className="skills__detail-title">{group.title}</h3>
                </div>
              </div>
              <ul className="skills__chips">
                {group.skills.map((s) => (
                  <li className="skills__chip" key={s}>
                    {s}
                  </li>
                ))}
              </ul>
              {group.note && <p className="skills__note">{group.note}</p>}
            </div>
          </div>

          <div className="skills__stage" ref={stage}>
            <div className="skills__stage-inner" style={{ '--c': group.color }}>
              <div className="skills__halo" aria-hidden="true" />
              <ErrorBoundary fallback={<FlatCloud activeId={group.id} />}>
                <Suspense fallback={<div className="skills__loading mono">Loading 3D…</div>}>
                  <SkillSphere
                    activeId={group.id}
                    progressRef={progressRef}
                    interactive={interactive}
                    running={running}
                  />
                </Suspense>
              </ErrorBoundary>
            </div>
            <div className="skills__hud mono" aria-hidden="true">
              <span>{interactive ? 'Drag to rotate' : 'Tap a group'}</span>
              <span className="skills__meter">
                <span className="skills__meter-fill" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
