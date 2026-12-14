export interface Product {
  id: string
  name: string
  description: string
  notes: string
  price: number
  image: string
  alt: string
  glow: string
}

export const products: Product[] = [
  { id: 'espresso', name: 'Noiré Signature Espresso', description: 'Our house blend pulled short, with a dense hazelnut crema.', notes: '18 g in, 36 g out, 28 seconds', price: 280, image: 'menu-espresso', alt: 'A short glass of espresso on a saucer against a dark wall', glow: '#8a4a22' },
  { id: 'caramel', name: 'Velvet Caramel Latte', description: 'Burnt caramel folded into silk-textured milk.', notes: 'House caramel, double shot, whole or oat milk', price: 420, image: 'menu-latte', alt: 'Two tall layered caramel lattes in warm evening light', glow: '#c07a2c' },
  { id: 'mocha', name: 'Midnight Mocha', description: '70% cacao melted through a double ristretto.', notes: 'Single-estate cacao and a pinch of sea salt', price: 440, image: 'menu-mocha', alt: 'A mocha with rosetta latte art in a dark cup', glow: '#7b2f1d' },
  { id: 'coldbrew', name: 'Golden Vanilla Cold Brew', description: 'Steeped for eighteen hours, finished with real vanilla.', notes: 'Served over a single clear ice block', price: 460, image: 'menu-coldbrew', alt: 'A glass jar of iced cold brew against a deep blue-black backdrop', glow: '#b8903f' },
  { id: 'affogato', name: 'Dark Chocolate Affogato', description: 'Hot espresso poured over dark chocolate gelato at your table.', notes: 'Contains dairy', price: 520, image: 'menu-affogato', alt: 'Scoops of gelato in a white cup with espresso', glow: '#94603a' },
  { id: 'cappuccino', name: 'Classic Cappuccino', description: 'Equal parts espresso, steamed milk and fine foam.', notes: 'Dusted with cacao on request', price: 340, image: 'menu-cappuccino', alt: 'A cappuccino with leaf latte art in a white cup', glow: '#a9743f' },
]

export const inr = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
