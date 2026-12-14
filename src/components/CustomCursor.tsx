import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsapConfig'
import { useMediaQuery } from '../hooks/device'

export default function CustomCursor() {
  const enabled = useMediaQuery('(pointer: fine) and (prefers-reduced-motion: no-preference)')
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return
    const root = document.documentElement
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08 })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08 })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' })
    const move = (e: PointerEvent) => {
      root.classList.add('has-cursor')
      gsap.set([dot.current, ring.current], { opacity: 1 })
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      ring.current?.classList.toggle('is-hot', !!(e.target as Element).closest?.('a, button, summary, [data-grab]'))
    }
    const leave = () => gsap.set([dot.current, ring.current], { opacity: 0 })
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      root.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <div ref={dot} className="cursor-dot" style={{ opacity: 0 }} aria-hidden="true" />
      <div ref={ring} className="cursor-ring" style={{ opacity: 0 }} aria-hidden="true" />
    </>
  )
}
