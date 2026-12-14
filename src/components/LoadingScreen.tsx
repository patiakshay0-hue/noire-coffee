import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { gsap } from '../animations/gsapConfig'

/** Counts up toward real load progress, then lifts away. */
export default function LoadingScreen({ progress, onDone }: { progress: number; onDone: () => void }) {
  const [shown, setShown] = useState(0)
  const [gone, setGone] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    const id = window.setInterval(() => setShown((s) => Math.min(progress, s + Math.max(1, Math.ceil((progress - s) * 0.12)))), 30)
    return () => window.clearInterval(id)
  }, [progress])

  useEffect(() => {
    if (shown < 100) return
    const tween = gsap.to(root.current, {
      yPercent: -100,
      duration: 1,
      delay: 0.25,
      ease: 'expo.inOut',
      onStart: () => done.current(),
      onComplete: () => setGone(true),
    })
    return () => {
      tween.kill()
    }
  }, [shown >= 100])

  if (gone) return null
  return (
    <div ref={root} className="loader" role="progressbar" aria-label="Loading NOIRÉ" aria-valuemin={0} aria-valuemax={100} aria-valuenow={shown}>
      <div className="loader-word" style={{ '--p': `${shown}%` } as CSSProperties}>
        NOIRÉ
      </div>
      <div className="loader-count">{shown}%</div>
    </div>
  )
}
