import { useState, type FormEvent, type MouseEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { goTo } from '../animations/scroll'
import credits from '../data/credits.json'
import { links } from './Navigation'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const subscribe = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setMessage('Enter an email address like name@example.com.')
      return
    }
    setMessage('That address looks good. This is a concept site, so nothing was sent or stored.')
    setEmail('')
  }

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    goTo(id)
  }

  return (
    <footer className="footer" id="contact" tabIndex={-1}>
      <div className="footer-grid">
        <div>
          <p className="logo">NOIRÉ</p>
          <p className="lede mt-3">The art of coffee.</p>
        </div>
        <nav aria-label="Footer">
          <h2>Explore</h2>
          {links.map((l) => (
            <div key={l.id}>
              <a href={`#${l.id}`} className="link" onClick={go(l.id)}>
                {l.label}
              </a>
            </div>
          ))}
        </nav>
        <div>
          <h2>Contact</h2>
          <p>
            <a className="link" href="mailto:hello@noire.example">
              hello@noire.example
            </a>
          </p>
          <p>+91 00000 00000</p>
          <p>Address to be announced</p>
          <p>
            <a className="link" href="https://www.instagram.com/" target="_blank" rel="noreferrer">
              Instagram
            </a>
          </p>
        </div>
        <div>
          <h2>Letters from the roastery</h2>
          <form onSubmit={subscribe} noValidate>
            <div className="field">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Email address" autoComplete="email" />
              <button type="submit" className="icon-btn" aria-label="Subscribe">
                <ArrowRight size={18} strokeWidth={1.4} />
              </button>
            </div>
            <p role="status" className="text-sm mt-3 text-champagne min-h-6">
              {message}
            </p>
          </form>
        </div>
      </div>

      <p className="giant" aria-hidden="true">
        NOIRÉ
      </p>
      <p className="text-sm opacity-60 mt-6">© {new Date().getFullYear()} NOIRÉ. A fictional coffee house, designed as a concept.</p>
      <details>
        <summary>Photo and music credits</summary>
        <ul>
          {credits.map((c) => (
            <li key={c.name}>
              <a href={c.page} target="_blank" rel="noreferrer" className="underline">
                {c.name}
              </a>{' '}
              by {c.author}, {c.lic}
            </li>
          ))}
        </ul>
        <p>Images are resized from the originals and colour graded on screen. All files are from Wikimedia Commons.</p>
      </details>
    </footer>
  )
}
