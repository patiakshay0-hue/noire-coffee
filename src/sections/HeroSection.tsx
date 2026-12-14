import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { gsap, useGSAPContext } from '../animations/gsapConfig'
import { goTo } from '../animations/scroll'
import { machineSound } from '../audio/engine'
import AnimatedText from '../components/AnimatedText'
import ErrorBoundary from '../components/ErrorBoundary'
import Magnetic from '../components/MagneticButton'
import { img } from '../data/images'
import { hasWebGL, useQuality, useReducedMotion } from '../hooks/device'
import { useInView } from '../hooks/useInView'
import { hero } from '../three/heroState'

const CoffeeScene = lazy(() => import('../three/CoffeeScene'))

export default function HeroSection({ started, onReady }: { started: boolean; onReady: () => void }) {
  const quality = useQuality()
  const reduced = useReducedMotion()
  const [webgl] = useState(hasWebGL)
  const [viewRef, inView] = useInView<HTMLDivElement>()
  const [playing, setPlaying] = useState(true)
  const timeline = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => {
    if (!webgl) onReady()
  }, [webgl, onReady])

  const root = useGSAPContext<HTMLElement>((el) => {
    gsap.to(hero, { scroll: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
    gsap.to(el.querySelector('.hero-copy'), { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: el, start: '15% top', end: '75% top', scrub: true } })
  })

  useEffect(() => {
    if (!started) return
    const el = root.current!
    const ctx = gsap.context(() => {
      const words = el.querySelectorAll('.hero-copy .word > span')
      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: () => setPlaying(false) })
      timeline.current = tl
      Object.assign(hero, { light: 0, dolly: 0, dust: 0, beans: 0, vessel: 0, head: 0, tail: 0, fill: 0, ribbons: 0, reveal: 0 })
      // Darkness, then the light and dust.
      tl.to(hero, { light: 1, duration: 3 }, 0.2)
        .to(hero, { dust: 1, duration: 2.4 }, 0.5)
        .to(hero, { dolly: 1, duration: 8, ease: 'sine.inOut' }, 0)
        // Beans drift in.
        .to(hero, { beans: 1, duration: 3, ease: 'power2.out' }, 1.3)
        // The vessel rises and the espresso is poured.
        .to(hero, { vessel: 1, duration: 1.8, ease: 'power3.out' }, 2.6)
        .to(hero, { head: 1, duration: 0.8, ease: 'power2.in', onStart: machineSound }, 3.7)
        .to(hero, { fill: 1, duration: 3.6, ease: 'sine.inOut' }, 4.4)
        .to(hero, { ribbons: 1, duration: 3, ease: 'power1.inOut' }, 4.6)
        .to(hero, { tail: 1, duration: 0.7, ease: 'power2.in' }, 7.6)
        // The brand reveal.
        .to(hero, { reveal: 1, duration: 2.4, ease: 'power3.inOut' }, 5.6)
        .set('.hero-copy', { visibility: 'visible' }, 6.2)
        .from('.hero-brand', { opacity: 0, letterSpacing: '1.4em', duration: 1.8, ease: 'expo.out' }, 6.2)
        .from(words, { yPercent: 118, rotate: 5, duration: 1.3, ease: 'expo.out', stagger: 0.12 }, 6.5)
        .from('.hero-sub', { opacity: 0, y: 24, duration: 1 }, 7.1)
        .from('.hero-actions > *', { opacity: 0, y: 30, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, 7.3)
        .from('.scroll-cue', { opacity: 0, duration: 1 }, 7.8)
      if (reduced) {
        tl.progress(1)
        setPlaying(false)
      }
    }, el)

    // Visitors who start scrolling shouldn't have to wait for the film.
    const hurry = () => {
      if (window.scrollY > 30) timeline.current?.timeScale(4)
    }
    window.addEventListener('scroll', hurry, { passive: true })
    return () => {
      window.removeEventListener('scroll', hurry)
      ctx.revert()
    }
  }, [started, reduced])

  const fallback = <img className="fallback" src={img('roast-beans')} alt="" />

  const replay = () => {
    setPlaying(true)
    timeline.current?.timeScale(1).restart()
  }

  return (
    <section ref={root} id="home" className="hero" tabIndex={-1} aria-label="NOIRÉ, the art of coffee">
      <div ref={viewRef} className="hero-stage">
        {webgl ? (
          <ErrorBoundary fallback={fallback} onError={onReady}>
            <Suspense fallback={null}>
              <CoffeeScene quality={quality} active={inView} reduced={reduced} onReady={onReady} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          fallback
        )}
      </div>
      <div className="hero-shade" />

      <div className="hero-copy">
        <p className="hero-brand">NOIRÉ</p>
        <AnimatedText as="h1" text="BEYOND THE ORDINARY." reveal="manual" />
        <p className="hero-sub lede">Where every drop tells a story.</p>
        <div className="hero-actions flex flex-wrap gap-3 mt-6">
          <span>
            <Magnetic>
              <button className="btn btn-solid" onClick={() => goTo('menu')}>
                Explore our menu
              </button>
            </Magnetic>
          </span>
          <span>
            <Magnetic>
              <button className="btn" onClick={() => goTo('story')}>
                Discover our story
              </button>
            </Magnetic>
          </span>
        </div>
      </div>

      {started && !reduced && webgl && (
        <button className="hero-skip" onClick={() => (playing ? timeline.current?.progress(1) : replay())}>
          {playing ? 'Skip intro' : 'Replay intro'}
        </button>
      )}
      <button className="scroll-cue" onClick={() => goTo('story')}>
        <span>Scroll to taste</span>
        <i aria-hidden="true" />
      </button>
    </section>
  )
}
