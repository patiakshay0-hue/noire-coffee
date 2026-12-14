import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus, X } from 'lucide-react'
import { lockScroll } from '../animations/scroll'
import { img } from '../data/images'
import { inr } from '../data/menu'
import { useCart } from '../store/cart'

export default function CartDrawer() {
  const { open, setOpen, lines, total, setQty, clear } = useCart()
  const [checkedOut, setCheckedOut] = useState(false)

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    setCheckedOut(false)
    const back = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
      back?.focus({ preventScroll: true })
    }
  }, [open, setOpen])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="scrim" className="scrim" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside key="drawer" className="drawer" role="dialog" aria-modal="true" aria-label="Your bag" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}>
            <div className="flex items-center justify-between px-6 py-5 border-b border-champagne/15">
              <h2 className="text-2xl">Your bag</h2>
              <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close bag" autoFocus>
                <X size={22} strokeWidth={1.3} />
              </button>
            </div>

            <ul className="flex-1 overflow-y-auto px-6 m-0 list-none" data-lenis-prevent>
              {lines.length === 0 && <li className="py-10 lede">Your bag is empty. Add something from the signature collection.</li>}
              {lines.map(({ product, qty }) => (
                <li key={product.id} className="flex gap-4 py-5 border-b border-champagne/10">
                  <img src={img(product.image)} alt="" className="h-24 w-20 object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-lg leading-tight">{product.name}</p>
                    <p className="text-champagne text-sm mt-1">{inr(product.price * qty)}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="stepper">
                        <button onClick={() => setQty(product.id, qty - 1)} aria-label={`One fewer ${product.name}`}>
                          <Minus size={14} />
                        </button>
                        <span aria-live="polite">{qty}</span>
                        <button onClick={() => setQty(product.id, qty + 1)} aria-label={`One more ${product.name}`}>
                          <Plus size={14} />
                        </button>
                      </div>
                      <button className="text-sm underline underline-offset-4 opacity-70" onClick={() => setQty(product.id, 0)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {lines.length > 0 && (
              <div className="px-6 py-6 border-t border-champagne/15 grid gap-4">
                <div className="flex justify-between items-baseline">
                  <span>Subtotal</span>
                  <span className="price">{inr(total)}</span>
                </div>
                {checkedOut ? (
                  <p role="status" className="text-sm text-champagne">
                    NOIRÉ is a concept café, so checkout stops here. No order was placed and nothing was charged.
                  </p>
                ) : (
                  <button className="btn btn-solid" onClick={() => setCheckedOut(true)}>
                    Checkout
                  </button>
                )}
                <button className="text-sm opacity-60 justify-self-center" onClick={clear}>
                  Empty the bag
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
