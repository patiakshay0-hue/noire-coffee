import { useGSAPContext } from '../animations/gsapConfig'
import { parallax, unveil } from '../animations/scrollAnimations'
import AnimatedText from '../components/AnimatedText'
import { img } from '../data/images'

function Frame({ name, alt, shift = 6 }: { name: string; alt: string; shift?: number }) {
  return (
    <div className="frame" data-unveil>
      <img src={img(name)} alt={alt} loading="lazy" data-parallax={shift} style={{ height: '116%', top: '-8%' }} />
    </div>
  )
}

const principles = [
  { num: '01', title: 'Sourced with purpose', body: 'Carefully selected coffee beans from exceptional origins.', more: 'We buy by the lot, from growers whose harvest we can name.' },
  { num: '02', title: 'Crafted with passion', body: 'Every cup prepared with precision and creativity.', more: 'Each shot is weighed and timed, then finished by hand.' },
  { num: '03', title: 'Served with soul', body: 'A coffee experience designed to be remembered.', more: 'Low light, unhurried tables and a barista who remembers your order.' },
]

export default function ExperienceSection() {
  const root = useGSAPContext<HTMLElement>((el) => {
    parallax(el)
    unveil(el)
  })

  const words = (i: number) => (
    <div className="words">
      <p className="num">{principles[i].num}</p>
      <h3>{principles[i].title}</h3>
      <p className="lede">{principles[i].body}</p>
      <p className="lede mt-4 opacity-70">{principles[i].more}</p>
    </div>
  )

  return (
    <section ref={root} id="story" className="section" tabIndex={-1}>
      <AnimatedText text="NOT JUST COFFEE. AN EXPERIENCE." className="h-display max-w-[14ch]" />
      <p className="lede mt-8 md:ml-[42%]">
        NOIRÉ began with one idea: a cup deserves the same attention as anything else made by hand. We roast in small batches, after dark, while the city is quiet.
      </p>

      <div className="roast">
        <img src={img('roast-beans')} alt="Dark beans turning in a roasting drum's cooling tray" loading="lazy" data-parallax="8" />
        <div className="smoke" />
        <div className="smoke" style={{ left: '50%', animationDelay: '-7s' }} />
      </div>

      <article className="principle">
        <div className="media">
          <Frame name="beans-macro" alt="Macro view of glossy roasted coffee beans" />
          <div className="inset-shot">
            <Frame name="roaster" alt="A drum coffee roaster beside sacks of green beans" shift={4} />
          </div>
        </div>
        {words(0)}
      </article>
      <article className="principle flip">
        <div className="media">
          <Frame name="barista" alt="A barista watching closely as espresso pours" />
        </div>
        {words(1)}
      </article>
      <article className="principle wide">
        <div className="media">
          <Frame name="moment" alt="A latte resting on a wooden table by a window" />
        </div>
        {words(2)}
      </article>
    </section>
  )
}
