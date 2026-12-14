import { gsap } from './gsapConfig'

const motionOK = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Moves each [data-parallax="n"] element by n percent across its time on screen. */
export function parallax(root: HTMLElement) {
  if (!motionOK()) return
  root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const amount = Number(el.dataset.parallax)
    gsap.fromTo(el, { yPercent: -amount }, { yPercent: amount, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
  })
}

/** Opens [data-unveil] frames like a shutter while the picture settles. */
export function unveil(root: HTMLElement) {
  if (!motionOK()) return
  root.querySelectorAll<HTMLElement>('[data-unveil]').forEach((el) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%', once: true } })
    tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' })
      .fromTo(el.querySelector('img'), { scale: 1.35 }, { scale: 1.02, duration: 1.8, ease: 'expo.out' }, 0.2)
  })
}
