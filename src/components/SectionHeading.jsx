import { useRef } from 'react'
import { gsap, SplitText, useGSAP } from '../lib/gsap'

// "(02) — Experience" label with a rule that draws in, then a title whose lines rise into place.
// Inside a pinned panel, pass `endWith` (a selector for an ancestor that contains the whole pin, e.g. the
// section): the reveal then only resets once that ancestor has scrolled away, not as soon as the pin starts.
export default function SectionHeading({ index, label, children, className = '', endWith }) {
  const root = useRef(null)

  useGSAP(
    () => {
      const endTrigger = endWith ? root.current.closest(endWith) : undefined
      const trigger = {
        trigger: root.current,
        start: 'top 82%',
        ...(endTrigger && { endTrigger, end: 'bottom top' }),
      }
      gsap.from('.sh__rule', { scaleX: 0, duration: 1.4, ease: 'power3.inOut', scrollTrigger: trigger })
      gsap.from('.sh__label > span', { y: 14, opacity: 0, stagger: 0.08, scrollTrigger: trigger })

      SplitText.create('.sh__title', {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.1,
            stagger: 0.1,
            ease: 'power4.out',
            scrollTrigger: trigger,
          }),
      })
    },
    { scope: root },
  )

  return (
    <header className={`sh ${className}`} ref={root}>
      <div className="sh__label mono">
        <span className="sh__index">({index})</span>
        <span>{label}</span>
        <i className="sh__rule" />
      </div>
      <h2 className="sh__title">{children}</h2>
    </header>
  )
}
