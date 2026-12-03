import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/gsap'

const GAP = 30 // px between dots
const REACH = 190 // px radius of the cursor's influence
const ACCENT = '212, 255, 63'

/**
 * Canvas dot grid behind the hero. A ripple runs outward when the intro starts,
 * a slow wave drifts across the grid, and dots near the pointer glow and push away.
 * Only animates while the hero is on screen.
 */
export default function HeroField({ ready }) {
  const ref = useRef(null)
  const startRef = useRef(null)

  useEffect(() => {
    if (ready && startRef.current === null) startRef.current = performance.now()
  }, [ready])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = prefersReducedMotion()
    let w = 0
    let h = 0
    let dots = []
    let raf = 0
    let visible = true
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = []
      const ox = (w % GAP) / 2
      const oy = (h % GAP) / 2
      for (let x = ox; x <= w; x += GAP) for (let y = oy; y <= h; y += GAP) dots.push(x, y)
      if (still) draw(performance.now())
    }

    const draw = (now) => {
      ctx.clearRect(0, 0, w, h)
      mouse.x += (mouse.tx - mouse.x) * 0.14
      mouse.y += (mouse.ty - mouse.y) * 0.14

      const t = now / 1000
      const since = startRef.current === null ? -1 : (now - startRef.current) / 1000
      const ripple = since >= 0 && since < 3.2 ? since * Math.max(w, h) * 0.45 : -1
      const cx = w * 0.5
      const cy = h * 0.55

      for (let i = 0; i < dots.length; i += 2) {
        const x = dots[i]
        const y = dots[i + 1]
        const dx = x - mouse.x
        const dy = y - mouse.y
        const dist = Math.sqrt(dx * dx + dy * dy) || 1
        const near = Math.max(0, 1 - dist / REACH)
        const ring = ripple < 0 ? 0 : Math.max(0, 1 - Math.abs(Math.hypot(x - cx, y - cy) - ripple) / 90)
        const wave = still ? 0 : (Math.sin(x * 0.011 + y * 0.007 - t * 1.1) + 1) * 0.5

        const heat = Math.max(near, ring)
        const size = 1.1 + wave * 0.5 + heat * 2.6
        const push = near * near * 14
        const px = x + (dx / dist) * push
        const py = y + (dy / dist) * push

        if (heat > 0.04) {
          ctx.fillStyle = `rgba(${ACCENT}, ${0.15 + heat * 0.85})`
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${0.05 + wave * 0.1})`
        }
        ctx.fillRect(px - size / 2, py - size / 2, size, size)
      }
    }

    const loop = (now) => {
      if (visible) draw(now)
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.tx = e.clientX - r.left
      mouse.ty = e.clientY - r.top
      if (mouse.x < -999) {
        mouse.x = mouse.tx
        mouse.y = mouse.ty
      }
    }
    const onLeave = () => {
      mouse.tx = -9999
      mouse.ty = -9999
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(canvas)
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    if (!still) {
      raf = requestAnimationFrame(loop)
      window.addEventListener('pointermove', onMove)
      document.addEventListener('pointerleave', onLeave)
    }

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas className="hero__field" ref={ref} aria-hidden="true" />
}
