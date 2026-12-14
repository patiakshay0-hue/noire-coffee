import { useLayoutEffect, useRef, type DependencyList } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
gsap.defaults({ ease: 'power3.out', duration: 1 })

/** Runs GSAP code scoped to an element and reverts it on unmount. */
export function useGSAPContext<T extends HTMLElement>(setup: (root: T) => void, deps: DependencyList = []) {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const ctx = gsap.context(() => setup(root), root)
    return () => ctx.revert()
  }, deps)
  return ref
}

export { gsap, ScrollTrigger }
