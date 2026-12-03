import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

gsap.defaults({ ease: 'power3.out', duration: 0.9 })

// Reveal animations replay in both scroll directions. Order: onEnter, onLeave, onEnterBack, onLeaveBack.
// - entering from below or above plays the reveal
// - leaving off the top resets it instantly (it's off-screen), ready to play again on the way back up
// - leaving off the bottom reverses it, so it visibly tucks away
// Scrubbed and pinned triggers ignore this. Reveals inside a pinned panel need an endTrigger that spans
// the whole pin (e.g. the section), or they count as "left" as soon as the pin starts.
ScrollTrigger.defaults({ toggleActions: 'play reset play reverse' })

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Breakpoints shared by every matchMedia() call so pinned layouts switch together.
export const MQ = {
  desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 899px), (prefers-reduced-motion: reduce)',
}

export { gsap, ScrollTrigger, SplitText, useGSAP }
