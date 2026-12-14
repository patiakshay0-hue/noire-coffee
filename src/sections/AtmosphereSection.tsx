import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap, ScrollTrigger, useGSAPContext } from '../animations/gsapConfig'
import { goTo } from '../animations/scroll'
import { parallax } from '../animations/scrollAnimations'
import AnimatedText from '../components/AnimatedText'
import Magnetic from '../components/MagneticButton'
import { img } from '../data/images'

const shots = [
  { cls: 'a', name: 'interior-hall', alt: 'A brick café hall lit by copper pendant lamps', lift: 0 },
  { cls: 'b', name: 'interior-lamps', alt: 'Caged filament bulbs glowing above a café window', lift: 14 },
  { cls: 'c', name: 'machine', alt: 'An espresso machine ready on the bar', lift: 6 },
  { cls: 'd', name: 'brass', alt: 'Polished brass coffee dispensers in a roastery', lift: 10 },
  { cls: 'e', name: 'barista', alt: 'A barista at work on the bar', lift: 18 },
]

const experiences = [
  { name: 'The Tasting Counter', time: 'Evenings, 45 minutes', text: 'Three origins side by side at the bar, poured and explained by the barista.' },
  { name: 'Roastery Morning', time: 'Saturdays, 90 minutes', text: 'Watch a batch roast, smell it change, and take some of it home.' },
  { name: 'The Quiet Table', time: 'All day', text: 'A corner seat, a slow pour-over and no one asking you to leave.' },
]

export default function AtmosphereSection() {
  const [finder, setFinder] = useState(false)
  const [choice, setChoice] = useState<number | null>(null)

  const root = useGSAPContext<HTMLElement>((el) => {
    parallax(el)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Layered scrolling: each picture travels at its own speed.
    el.querySelectorAll<HTMLElement>('[data-lift]').forEach((node) => {
      const lift = Number(node.dataset.lift)
      if (lift) gsap.fromTo(node, { y: lift * 6 }, { y: -lift * 6, ease: 'none', scrollTrigger: { trigger: node, start: 'top bottom', end: 'bottom top', scrub: 1 } })
    })
  })

  return (
    <section ref={root} id="visit" className="section" tabIndex={-1}>
      <AnimatedText text="GOOD COFFEE. BETTER MOMENTS." className="h-display max-w-[13ch]" />
      <div className="collage">
        {shots.map((s) => (
          <div key={s.cls} className={`frame ${s.cls}`} data-lift={s.lift}>
            <img src={img(s.name)} alt={s.alt} loading="lazy" data-parallax="7" style={{ height: '118%', top: '-9%' }} />
          </div>
        ))}
      </div>

      <div className="table-cta">
        <AnimatedText text="YOUR TABLE IS WAITING." className="h-display" />
        <Magnetic>
          <button className="btn btn-solid" aria-expanded={finder} aria-controls="finder" onClick={() => setFinder(!finder)}>
            Find your experience
          </button>
        </Magnetic>
        <div id="finder" className="finder">
          <AnimatePresence initial={false}>
            {finder && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }} onAnimationComplete={() => ScrollTrigger.refresh()}>
                <div className="finder-options">
                  {experiences.map((x, i) => (
                    <button key={x.name} aria-pressed={choice === i} onClick={() => setChoice(i)}>
                      <strong>{x.name}</strong>
                      <span className="text-champagne text-sm">{x.time}</span>
                    </button>
                  ))}
                </div>
                <div className="pt-6 text-center grid gap-4 justify-items-center" aria-live="polite">
                  {choice === null ? (
                    <p className="lede">Choose one to see what it includes.</p>
                  ) : (
                    <>
                      <p className="lede">{experiences[choice].text}</p>
                      <button className="btn" onClick={() => goTo('contact')}>
                        Contact us to reserve
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
