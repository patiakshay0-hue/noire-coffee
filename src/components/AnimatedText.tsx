import { createElement } from 'react'
import { gsap, useGSAPContext } from '../animations/gsapConfig'

interface Props {
  text: string
  as?: 'h1' | 'h2' | 'h3' | 'p'
  className?: string
  /** 'scroll' reveals when it enters the screen; 'manual' leaves the timing to a parent timeline. */
  reveal?: 'scroll' | 'manual'
}

/** Masked, staggered word reveal. Screen readers get the sentence once, unsplit. */
export default function AnimatedText({ text, as = 'h2', className, reveal = 'scroll' }: Props) {
  const ref = useGSAPContext<HTMLDivElement>(
    (root) => {
      if (reveal !== 'scroll' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.from(root.querySelectorAll('.word > span'), {
        yPercent: 118,
        rotate: 4,
        transformOrigin: '0 100%',
        duration: 1.25,
        ease: 'expo.out',
        stagger: 0.075,
        scrollTrigger: { trigger: root, start: 'top 86%', once: true },
      })
    },
    [text, reveal],
  )

  return (
    <div ref={ref}>
      {createElement(
        as,
        { className, 'aria-label': text },
        text.split(' ').map((word, i) => (
          <span key={i} aria-hidden="true">
            <span className="word">
              <span>{word}</span>
            </span>{' '}
          </span>
        )),
      )}
    </div>
  )
}
