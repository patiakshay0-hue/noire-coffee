import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './animations/gsapConfig'
import { lockScroll, scrollToY, scroller } from './animations/scroll'
import CartDrawer from './components/CartDrawer'
import CustomCursor from './components/CustomCursor'
import ErrorBoundary from './components/ErrorBoundary'
import Footer from './components/Footer'
import LoadingScreen from './components/LoadingScreen'
import Navigation from './components/Navigation'
import SoundToggle from './components/SoundToggle'
import { useReducedMotion } from './hooks/device'
import AtmosphereSection from './sections/AtmosphereSection'
import CoffeeLabSection from './sections/CoffeeLabSection'
import ExperienceSection from './sections/ExperienceSection'
import HeroSection from './sections/HeroSection'
import MenuSection from './sections/MenuSection'
import OriginsSection from './sections/OriginsSection'
import { CartProvider } from './store/cart'

function useSmoothScroll(reduced: boolean) {
  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 })
    scroller.lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    if (document.documentElement.classList.contains('is-locked')) lenis.stop()
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      scroller.lenis = null
    }
  }, [reduced])
}

/** Draws a curtain across long jumps between sections. */
function Curtain({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let timeline: gsap.core.Timeline | null = null
    const go = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      const el = document.getElementById(id)
      if (!el) return
      const top = () => (id === 'home' ? 0 : el.getBoundingClientRect().top + window.scrollY)
      const arrive = () => {
        history.replaceState(null, '', id === 'home' ? location.pathname : `#${id}`)
        el.focus({ preventScroll: true })
      }
      if (reduced || Math.abs(top() - window.scrollY) < window.innerHeight * 1.2) {
        scrollToY(top())
        arrive()
        return
      }
      timeline?.kill()
      timeline = gsap
        .timeline()
        .set(ref.current, { transformOrigin: '50% 100%' })
        .to(ref.current, { scaleY: 1, duration: 0.55, ease: 'expo.inOut' })
        .add(() => {
          scrollToY(top(), true)
          ScrollTrigger.update()
          arrive()
        })
        .set(ref.current, { transformOrigin: '50% 0%' }, '+=0.2')
        .to(ref.current, { scaleY: 0, duration: 0.7, ease: 'expo.inOut' })
    }
    window.addEventListener('noire:go', go)
    return () => {
      window.removeEventListener('noire:go', go)
      timeline?.kill()
    }
  }, [reduced])
  return (
    <div ref={ref} className="curtain" aria-hidden="true">
      <span>NOIRÉ</span>
    </div>
  )
}

export default function App() {
  const reduced = useReducedMotion()
  const [fonts, setFonts] = useState(false)
  const [scene, setScene] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [started, setStarted] = useState(false)
  useSmoothScroll(reduced)

  const sceneReady = useCallback(() => setScene(true), [])

  useEffect(() => {
    setMounted(true)
    void document.fonts.ready.then(() => setFonts(true))
    // Never hold a visitor on the loader if the 3D scene is slow or blocked.
    const bail = window.setTimeout(() => {
      setFonts(true)
      setScene(true)
    }, 9000)
    return () => window.clearTimeout(bail)
  }, [])

  useEffect(() => {
    if (!started) {
      lockScroll(true)
      return
    }
    lockScroll(false)
    ScrollTrigger.refresh()
    const hash = location.hash.slice(1)
    if (hash) window.dispatchEvent(new CustomEvent('noire:go', { detail: hash }))
  }, [started])

  const progress = (mounted ? 25 : 0) + (fonts ? 25 : 0) + (scene ? 50 : 0)

  return (
    <CartProvider>
      <LoadingScreen progress={progress} onDone={() => setStarted(true)} />
      <Navigation />
      <main>
        <HeroSection started={started} onReady={sceneReady} />
        <ExperienceSection />
        <MenuSection />
        <ErrorBoundary fallback={null}>
          <CoffeeLabSection />
        </ErrorBoundary>
        <OriginsSection />
        <AtmosphereSection />
      </main>
      <Footer />
      <CartDrawer />
      <SoundToggle />
      <Curtain reduced={reduced} />
      <CustomCursor />
    </CartProvider>
  )
}
