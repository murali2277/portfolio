import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'

let lenis = null

export function scrollToTarget(target, options = {}) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4, ...options })
    return
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' })
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
}

/**
 * Lenis smooth scrolling driven by GSAP's ticker, so ScrollTrigger and Lenis
 * read the same frame. Scrolling stays locked until `enabled` is true
 * (while the loader is on screen).
 */
export function useSmoothScroll(enabled) {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    if (prefersReducedMotion()) return

    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenis = null
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (!enabled) {
      lenis?.stop()
      root.classList.add('is-locked')
      return
    }
    root.classList.remove('is-locked')
    lenis?.start()
    // Fonts change text heights, so measure triggers again once they've loaded.
    ScrollTrigger.refresh()
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [enabled])
}
