import { useEffect, useRef, useState } from 'react'
import { Coffee, Music, VolumeX } from 'lucide-react'
import { startAudio, stopAudio } from '../audio/engine'
import track from '../../assets/audio/smooth-jazz-night.mp3'

/** Two small buttons in the top bar. Music is on for everyone until they turn it off. */
const PREF = 'noire.music'

const remembered = () => {
  try {
    return localStorage.getItem(PREF) !== 'off'
  } catch {
    return true
  }
}

export default function SoundToggle() {
  const [music, setMusic] = useState(remembered)
  const [ambience, setAmbience] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)

  useEffect(() => () => stopAudio(), [])

  useEffect(() => {
    const el = audio.current
    if (!el) return
    if (!music) {
      el.pause()
      return
    }
    el.volume = 0.3
    const gestures = ['pointerup', 'keydown', 'touchend'] as const
    const stopListening = () => gestures.forEach((g) => window.removeEventListener(g, start))
    // Browsers refuse sound before the visitor interacts, so the first tap, click or key starts it.
    function start(e?: Event) {
      if ((e?.target as Element | null)?.closest?.('[data-music]')) return
      el!.play().then(stopListening, () => {})
    }
    gestures.forEach((g) => window.addEventListener(g, start))
    start()
    return stopListening
  }, [music])

  const toggleMusic = () => {
    const next = !music
    try {
      localStorage.setItem(PREF, next ? 'on' : 'off')
    } catch {
      /* storage may be blocked; the choice then lasts for this visit */
    }
    setMusic(next)
    if (next) void audio.current?.play().catch(() => {})
  }

  const toggleAmbience = () => {
    if (ambience) stopAudio()
    else void startAudio()
    setAmbience(!ambience)
  }

  const musicLabel = music ? 'Turn music off' : 'Turn music on'
  const ambienceLabel = ambience ? 'Turn café sounds off' : 'Turn café sounds on'

  return (
    <>
      <audio ref={audio} src={track} loop preload="auto" />
      <button data-music className="icon-btn sound-btn" onClick={toggleMusic} aria-pressed={music} aria-label={musicLabel} title={musicLabel}>
        {music ? <Music size={18} strokeWidth={1.4} /> : <VolumeX size={19} strokeWidth={1.4} />}
      </button>
      <button className="icon-btn sound-btn" onClick={toggleAmbience} aria-pressed={ambience} aria-label={ambienceLabel} title={ambienceLabel}>
        <Coffee size={18} strokeWidth={1.4} />
      </button>
    </>
  )
}
