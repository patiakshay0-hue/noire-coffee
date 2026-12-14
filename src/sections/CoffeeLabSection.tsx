import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { ScrollTrigger, useGSAPContext } from '../animations/gsapConfig'
import { scrollToY } from '../animations/scroll'
import AnimatedText from '../components/AnimatedText'
import ErrorBoundary from '../components/ErrorBoundary'
import { img } from '../data/images'
import { hasWebGL, useQuality, useReducedMotion } from '../hooks/device'
import { useInView } from '../hooks/useInView'
import type { LabControls } from '../three/LabScene'

const LabScene = lazy(() => import('../three/LabScene'))

const steps = [
  { name: 'SELECT', text: 'We choose the lot first: ripe cherries, one farm, one harvest.' },
  { name: 'GRIND', text: 'Ground to order, fine as sifted sand, seconds before brewing.' },
  { name: 'EXTRACT', text: 'Nine bars of pressure and about 28 seconds draw out the syrup.' },
  { name: 'EXPERIENCE', text: 'Crema, aroma, first sip. Turn the cup and take your time.' },
]

const lights = [
  { name: 'Amber', color: '#ffb863' },
  { name: 'Copper', color: '#e0714a' },
  { name: 'Morning', color: '#dce6ff' },
]

export default function CoffeeLabSection() {
  const quality = useQuality()
  const reduced = useReducedMotion()
  const [webgl] = useState(hasWebGL)
  const [nearRef, near] = useInView<HTMLDivElement>('700px')
  const [viewRef, visible] = useInView<HTMLDivElement>()
  const [mounted, setMounted] = useState(false)
  const [step, setStep] = useState(0)
  const [light, setLight] = useState(lights[0])
  const controls = useRef<LabControls>({ step: 0, spin: 0, velocity: 0, px: 0, py: 0 })
  const drag = useRef<number | null>(null)
  controls.current.step = step

  useEffect(() => {
    if (near) setMounted(true)
  }, [near])

  const root = useGSAPContext<HTMLElement>((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => setStep(Math.min(3, Math.floor(self.progress * 4))),
    })
  })

  const jump = (i: number) => {
    const el = root.current!
    const top = el.getBoundingClientRect().top + window.scrollY
    scrollToY(top + ((i + 0.4) / 4) * (el.offsetHeight - window.innerHeight))
  }

  const down = (e: PointerEvent) => {
    drag.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    const c = controls.current
    const r = e.currentTarget.getBoundingClientRect()
    c.px = ((e.clientX - r.left) / r.width) * 2 - 1
    c.py = ((e.clientY - r.top) / r.height) * 2 - 1
    if (drag.current === null) return
    const dx = e.clientX - drag.current
    drag.current = e.clientX
    c.spin += dx * 0.008
    c.velocity = dx * 0.002
  }
  const up = () => {
    drag.current = null
  }
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    controls.current.spin += e.key === 'ArrowLeft' ? -0.35 : 0.35
  }

  const fallback = <img className="fallback" src={img('menu-espresso')} alt="A glass of espresso" />

  return (
    <section ref={root} id="experience" className="lab" tabIndex={-1}>
      <div ref={nearRef} className="lab-sticky">
        <div
          ref={viewRef}
          className="lab-stage"
          data-grab
          tabIndex={0}
          role="group"
          aria-label="3D coffee cup. Drag, or use the left and right arrow keys, to turn it."
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={key}
        >
          {!webgl ? (
            fallback
          ) : (
            mounted && (
              <ErrorBoundary fallback={fallback}>
                <Suspense fallback={null}>
                  <LabScene controls={controls} quality={quality} mood={light.color} active={visible} reduced={reduced} />
                </Suspense>
              </ErrorBoundary>
            )
          )}
        </div>

        <div className="lab-head">
          <AnimatedText text="THE SCIENCE OF A PERFECT CUP." />
        </div>

        <ol className="lab-steps">
          {steps.map((s, i) => (
            <li key={s.name} aria-current={i === step ? 'step' : undefined}>
              <button onClick={() => jump(i)}>{s.name}</button>
              <div className="detail">
                <div>
                  <p>{s.text}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>

        {webgl && (
          <div className="lab-lights">
            <span>Drag the cup to turn it. Choose your light.</span>
            <div role="group" aria-label="Lighting">
              {lights.map((l) => (
                <button key={l.name} className="swatch" style={{ '--c': l.color } as CSSProperties} aria-pressed={l.name === light.name} aria-label={`${l.name} light`} title={`${l.name} light`} onClick={() => setLight(l)} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
