/** Café ambience synthesised in the browser. Background music is the YouTube player in MusicPlayer. */
let ctx: AudioContext | null = null
let master: GainNode
let timers: number[] = []

function noiseBuffer(ac: AudioContext, brown: boolean) {
  const buf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate)
  const data = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1
    if (brown) {
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.5
    } else data[i] = white
  }
  return buf
}

function noise(brown: boolean, type: BiquadFilterType, freq: number, gain: number) {
  const ac = ctx!
  const src = ac.createBufferSource()
  src.buffer = noiseBuffer(ac, brown)
  src.loop = true
  const filter = ac.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq
  const g = ac.createGain()
  g.gain.value = gain
  src.connect(filter).connect(g).connect(master)
  return { src, g }
}

function tone(freq: number, when: number, length: number, peak: number, out: AudioNode, attack = 0.01, type: OscillatorType = 'sine') {
  const ac = ctx!
  const o = ac.createOscillator()
  const g = ac.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, when)
  g.gain.exponentialRampToValueAtTime(peak, when + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, when + length)
  o.connect(g).connect(out)
  o.start(when)
  o.stop(when + length + 0.05)
}

/** Espresso machine: pump hum plus a steam hiss. */
export function machineSound() {
  if (!ctx || !timers.length) return
  const t = ctx.currentTime
  const hiss = noise(false, 'highpass', 3200, 0)
  hiss.g.gain.setValueAtTime(0, t)
  hiss.g.gain.linearRampToValueAtTime(0.045, t + 0.35)
  hiss.g.gain.linearRampToValueAtTime(0, t + 2.6)
  hiss.src.start(t)
  hiss.src.stop(t + 2.7)
  tone(92, t, 2.8, 0.05, master, 0.3, 'triangle')
}

function clink() {
  const t = ctx!.currentTime
  const f = 1900 + Math.random() * 900
  tone(f, t, 0.5, 0.02, master)
  tone(f * 1.51, t + 0.01, 0.3, 0.012, master)
}

export async function startAudio() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    noise(true, 'lowpass', 520, 0.11).src.start()
    noise(false, 'bandpass', 1100, 0.004).src.start()
  }
  await ctx.resume()
  timers.forEach(clearInterval)
  timers = [window.setInterval(clink, 5300), window.setInterval(machineSound, 17000)]
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.6)
  machineSound()
}

export function stopAudio() {
  if (!ctx) return
  timers.forEach(clearInterval)
  timers = []
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.15)
  const ac = ctx
  window.setTimeout(() => { if (!timers.length) void ac.suspend() }, 800)
}
