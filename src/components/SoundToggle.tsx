import { useEffect, useState } from 'react'
import { Music, Volume2, VolumeX } from 'lucide-react'
import { setMusic, startAudio, stopAudio } from '../audio/engine'

/** Sound is off until the visitor asks for it. */
export default function SoundToggle() {
  const [on, setOn] = useState(false)
  const [music, setMusicOn] = useState(true)

  useEffect(() => () => stopAudio(), [])

  const toggle = () => {
    if (on) stopAudio()
    else void startAudio(music)
    setOn(!on)
  }

  return (
    <div className="sound">
      <button onClick={toggle} aria-pressed={on} aria-label={on ? 'Turn sound off' : 'Turn sound on'}>
        {on ? <Volume2 size={17} strokeWidth={1.5} /> : <VolumeX size={17} strokeWidth={1.5} />}
        <span className="label">{on ? 'Sound on' : 'Sound off'}</span>
      </button>
      {on && (
        <button
          onClick={() => {
            setMusic(!music)
            setMusicOn(!music)
          }}
          aria-pressed={music}
          aria-label={music ? 'Turn music off' : 'Turn music on'}
        >
          <Music size={16} strokeWidth={1.5} />
          <span className="label">Music</span>
        </button>
      )}
    </div>
  )
}
