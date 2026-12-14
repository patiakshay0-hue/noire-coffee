import type Lenis from 'lenis'

/** Single handle on the smooth scroller so navigation, drawers and menus agree. */
export const scroller: { lenis: Lenis | null } = { lenis: null }

export function lockScroll(locked: boolean) {
  document.documentElement.classList.toggle('is-locked', locked)
  if (locked) scroller.lenis?.stop()
  else scroller.lenis?.start()
}

export function scrollToY(y: number, immediate = false) {
  if (scroller.lenis) scroller.lenis.scrollTo(y, { immediate, force: true, duration: 1.4 })
  else window.scrollTo({ top: y, behavior: immediate ? 'instant' : 'smooth' })
}

/** Section navigation with a curtain transition. */
export function goTo(id: string) {
  window.dispatchEvent(new CustomEvent('noire:go', { detail: id }))
}
