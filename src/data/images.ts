const files = import.meta.glob('../../assets/images/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

export function img(name: string): string {
  const url = files[`../../assets/images/${name}.webp`]
  if (!url) throw new Error(`Missing image asset: ${name}`)
  return url
}
