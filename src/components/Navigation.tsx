import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { goTo, lockScroll } from '../animations/scroll'
import { useCart } from '../store/cart'
import SoundToggle from './SoundToggle'

export const links = [
  { id: 'home', label: 'Home' },
  { id: 'story', label: 'Our Story' },
  { id: 'menu', label: 'The Menu' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]

export default function Navigation() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const { count, setOpen: setBag } = useCart()

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
      toggle.current?.focus({ preventScroll: true })
    }
  }, [open])

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    // Wait a tick so the scroll lock is released before travelling.
    window.setTimeout(() => goTo(id), 0)
  }

  return (
    <>
      <header className={`nav ${solid ? 'is-solid' : ''}`}>
        <a href="#home" className="logo" onClick={go('home')} aria-label="NOIRÉ, back to top">
          NOIRÉ
        </a>
        <nav className="nav-links" aria-label="Main">
          {links.map((l) => (
            <a key={l.id} href={`#${l.id}`} className="nav-link" onClick={go(l.id)}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <SoundToggle />
          <button className="icon-btn" onClick={() => setBag(true)} aria-label={`Open bag, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <ShoppingBag size={20} strokeWidth={1.4} />
            {count > 0 && <span className="badge">{count}</span>}
          </button>
          <button ref={toggle} className="icon-btn menu-toggle" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
            <Menu size={22} strokeWidth={1.4} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="overlay-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: 'circle(0% at 92% 6%)' }}
            animate={{ clipPath: 'circle(150% at 92% 6%)' }}
            exit={{ clipPath: 'circle(0% at 92% 6%)' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <button className="icon-btn overlay-close" onClick={() => setOpen(false)} aria-label="Close menu" autoFocus>
              <X size={26} strokeWidth={1.2} />
            </button>
            {links.map((l, i) => (
              <motion.button key={l.id} className="item" onClick={go(l.id)} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.07, duration: 0.7, ease: [0.19, 1, 0.22, 1] }}>
                {l.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
