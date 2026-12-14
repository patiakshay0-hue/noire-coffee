import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { products, type Product } from '../data/menu'

type Quantities = Record<string, number>
interface CartApi {
  lines: { product: Product; qty: number }[]
  count: number
  total: number
  open: boolean
  setOpen: (v: boolean) => void
  add: (id: string) => void
  setQty: (id: string, qty: number) => void
  clear: () => void
}

const KEY = 'noire.bag'
const Ctx = createContext<CartApi | null>(null)

function load(): Quantities {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Quantities
    return Object.fromEntries(Object.entries(raw).filter(([id, q]) => Number.isInteger(q) && q > 0 && products.some((p) => p.id === id)))
  } catch {
    return {}
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [qty, setQuantities] = useState<Quantities>(load)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(qty)) } catch { /* storage may be blocked; the bag still works in memory */ }
  }, [qty])

  const api = useMemo<CartApi>(() => {
    const lines = products.filter((p) => qty[p.id]).map((product) => ({ product, qty: qty[product.id] }))
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.qty * l.product.price, 0),
      open,
      setOpen,
      add: (id) => setQuantities((q) => ({ ...q, [id]: Math.min(20, (q[id] ?? 0) + 1) })),
      setQty: (id, n) => setQuantities((q) => {
        const next = { ...q }
        if (n <= 0) delete next[id]
        else next[id] = Math.min(20, n)
        return next
      }),
      clear: () => setQuantities({}),
    }
  }, [qty, open])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart must be used inside CartProvider')
  return c
}
