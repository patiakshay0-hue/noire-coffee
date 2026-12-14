import { useGSAPContext } from '../animations/gsapConfig'
import { parallax, unveil } from '../animations/scrollAnimations'
import AnimatedText from '../components/AnimatedText'
import { img } from '../data/images'
import { origins } from '../data/origins'

export default function OriginsSection() {
  const root = useGSAPContext<HTMLElement>((el) => {
    parallax(el)
    unveil(el)
  })

  return (
    <section ref={root} id="origins" className="section">
      <AnimatedText text="THREE PLACES IN EVERY CUP." className="h-display max-w-[12ch]" />
      <p className="lede mt-8">Altitude, soil and weather decide how a coffee tastes long before it reaches our roaster.</p>
      {origins.map((o, i) => (
        <article key={o.country} className={`origin ${i % 2 ? 'flip' : ''}`}>
          <figure>
            <div className="frame" data-unveil>
              <img src={img(o.image)} alt={o.alt} loading="lazy" data-parallax="6" style={{ height: '116%', top: '-8%' }} />
            </div>
            <h3>{o.country}</h3>
            <figcaption>
              <p>{o.caption}</p>
            </figcaption>
          </figure>
          <dl>
            {(
              [
                ['Origin', o.origin],
                ['Flavor', o.flavor],
                ['Roast', o.roast],
                ['Aroma', o.aroma],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </article>
      ))}
    </section>
  )
}
