import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Check, Plus } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAPContext } from '../animations/gsapConfig'
import { scrollToY } from '../animations/scroll'
import AnimatedText from '../components/AnimatedText'
import { img } from '../data/images'
import { inr, products, type Product } from '../data/menu'
import { useCart } from '../store/cart'

const WIDE = '(min-width: 1000px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)'

function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()
  const [added, setAdded] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const light = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  const onAdd = () => {
    add(product.id)
    setAdded(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setAdded(false), 1400)
  }

  return (
    <article className="product" onPointerMove={light} style={{ '--glow': product.glow } as CSSProperties}>
      <div className="product-stage">
        <img src={img(product.image)} alt={product.alt} loading="lazy" />
        <div className="product-light" />
        <p className="product-notes">{product.notes}</p>
      </div>
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <div className="product-buy">
        <span className="price">{inr(product.price)}</span>
        <button className="btn" onClick={onAdd} aria-label={`Add ${product.name} to bag`}>
          {added ? <Check size={15} /> : <Plus size={15} />}
          {added ? 'Added' : 'Add'}
        </button>
      </div>
      <span className="sr-only" role="status">
        {added ? `${product.name} added to your bag` : ''}
      </span>
    </article>
  )
}

export default function MenuSection() {
  const root = useGSAPContext<HTMLElement>((el) => {
    const track = el.querySelector<HTMLElement>('.menu-track')!
    const bar = el.querySelector<HTMLElement>('.menu-progress i')!
    const mm = gsap.matchMedia()
    mm.add(WIDE, () => {
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)
      const size = () => {
        el.style.height = `${window.innerHeight + distance()}px`
      }
      size()
      ScrollTrigger.addEventListener('refreshInit', size)
      const scrollTrigger = { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true }
      gsap.to(track, { x: () => -distance(), ease: 'none', scrollTrigger })
      gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { ...scrollTrigger } })

      // Keyboard users: bring the focused card into view by scrolling the page.
      const onFocus = (e: FocusEvent) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>('.product')
        if (!card || !(e.target as HTMLElement).matches(':focus-visible')) return
        const want = Math.min(distance(), Math.max(0, card.offsetLeft - window.innerWidth / 3))
        scrollToY(el.getBoundingClientRect().top + window.scrollY + want)
      }
      track.addEventListener('focusin', onFocus)
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', size)
        track.removeEventListener('focusin', onFocus)
        el.style.height = ''
      }
    })
  })

  return (
    <section ref={root} id="menu" className="menu" tabIndex={-1}>
      <div className="menu-sticky">
        <div style={{ paddingInline: 'var(--gutter)' }}>
          <AnimatedText text="THE SIGNATURE COLLECTION." className="h-display" />
        </div>
        <div className="menu-track">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="menu-progress" aria-hidden="true">
          <i />
        </div>
      </div>
    </section>
  )
}
