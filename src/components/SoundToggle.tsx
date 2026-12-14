import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Coffee, Music, VolumeX } from 'lucide-react'
import { startAudio, stopAudio } from '../audio/engine'

/**
 * Background music plays through YouTube's own player, so the audio stays with its creator.
 * YouTube requires that player to stay visible, at least 200 × 200, while it plays.
 */
const TRACK = { id: '-TZzFZYMXMM', title: "Barista's Silent Work", by: 'RAW AND ROAST', url: 'https://www.youtube.com/watch?v=-TZzFZYMXMM' }
const PREF = 'noire.music'
const PLAYING = 1

interface YTPlayer {
  playVideo(): void
  setVolume(v: number): void
  getPlayerState(): number
  destroy(): void
}
declare global {
  interface Window {
    YT?: { Player: new (el: HTMLElement, options: object) => YTPlayer }
    onYouTubeIframeAPIReady?: () => void
  }
}

let api: Promise<void> | null = null
function loadApi() {
  api ??= new Promise<void>((resolve, reject) => {
    if (window.YT?.Player) return resolve()
    window.onYouTubeIframeAPIReady = () => resolve()
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      api = null
      reject(new Error('YouTube is unreachable'))
    }
    document.head.appendChild(script)
  })
  return api
}

const remembered = () => {
  try {
    return localStorage.getItem(PREF) !== 'off'
  } catch {
    return true
  }
}

export default function SoundToggle() {
  const [music, setMusic] = useState(remembered) // on for everyone until they turn it off
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ambience, setAmbience] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<YTPlayer | null>(null)

  useEffect(() => () => stopAudio(), [])

  // On phones the player sits at the top over the opening cup, then drops to the bottom so headings stay readable.
  useEffect(() => {
    const onScroll = () => document.documentElement.classList.toggle('past-hero', window.scrollY > window.innerHeight * 0.7)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!music || failed) return
    let cancelled = false
    let created: YTPlayer | null = null
    const gestures = ['pointerup', 'keydown', 'touchend'] as const
    // Browsers refuse sound before the visitor interacts, so the first tap, click or key starts it.
    const start = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('[data-music]')) return
      if (player.current && player.current.getPlayerState() !== PLAYING) player.current.playVideo()
    }
    const stopListening = () => gestures.forEach((g) => window.removeEventListener(g, start))
    gestures.forEach((g) => window.addEventListener(g, start))
    document.documentElement.classList.add('has-music')

    loadApi()
      .then(() => {
        if (cancelled || !host.current) return
        const mount = document.createElement('div')
        host.current.appendChild(mount)
        created = new window.YT!.Player(mount, {
          host: 'https://www.youtube-nocookie.com',
          videoId: TRACK.id,
          width: 200,
          height: 200,
          playerVars: { loop: 1, playlist: TRACK.id, playsinline: 1, rel: 0 },
          events: {
            onReady: () => {
              player.current = created
              created?.setVolume(35)
              created?.playVideo()
            },
            onStateChange: (e: { data: number }) => {
              setPlaying(e.data === PLAYING)
              // Once it has played, a visitor's pause must stick.
              if (e.data === PLAYING) stopListening()
            },
            onError: () => setFailed(true),
          },
        })
      })
      .catch(() => setFailed(true))

    const box = host.current
    return () => {
      cancelled = true
      stopListening()
      document.documentElement.classList.remove('has-music')
      player.current = null
      created?.destroy()
      box?.replaceChildren()
      setPlaying(false)
    }
  }, [music, failed])

  const remember = (on: boolean) => {
    try {
      localStorage.setItem(PREF, on ? 'on' : 'off')
    } catch {
      /* storage may be blocked; the choice then lasts for this visit */
    }
    setMusic(on)
  }

  const onMusic = () => {
    if (music && !playing) player.current?.playVideo()
    else remember(!music)
  }

  const toggleAmbience = () => {
    if (ambience) stopAudio()
    else void startAudio()
    setAmbience(!ambience)
  }

  const label = failed ? 'Music unavailable' : !music ? 'Music off' : playing ? 'Music on' : 'Play music'

  const ambienceLabel = ambience ? 'Turn café sounds off' : 'Turn café sounds on'

  return (
    <>
      {/* Portalled to the body so the top bar's styling cannot move or clip the fixed player. */}
      {music &&
        !failed &&
        createPortal(
          <aside className="music-dock" aria-label="Background music">
            <div ref={host} />
            <p>
              <a href={TRACK.url} target="_blank" rel="noreferrer">
                {TRACK.title}
              </a>{' '}
              by {TRACK.by}
            </p>
          </aside>,
          document.body,
        )}
      <button data-music className="icon-btn sound-btn" onClick={onMusic} disabled={failed} aria-pressed={playing} aria-label={label} title={label}>
        {music && !failed ? <Music size={18} strokeWidth={1.4} /> : <VolumeX size={19} strokeWidth={1.4} />}
      </button>
      <button className="icon-btn sound-btn" onClick={toggleAmbience} aria-pressed={ambience} aria-label={ambienceLabel} title={ambienceLabel}>
        <Coffee size={18} strokeWidth={1.4} />
      </button>
    </>
  )
}
