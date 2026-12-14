import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Quality } from '../hooks/device'
import { createBeanGeometry } from './beanGeometry'
import { CoffeeStream, CremaSurface, Splash, type PourState } from './CoffeeLiquid'
import { CeramicCup, ceramicRadius } from './EspressoCup'
import { Dust, Steam } from './SteamParticles'
import Studio from './Studio'

export interface LabControls {
  step: number
  spin: number
  velocity: number
  px: number
  py: number
}

const damp = THREE.MathUtils.damp

const shots = [
  { pos: [0, 3.6, 8.2], look: 0.9 },
  { pos: [1.4, 4.2, 7.4], look: 1.2 },
  { pos: [-1.3, 3.0, 7.0], look: 1.1 },
  { pos: [0, 5.8, 4.8], look: 0.7 },
]

/** Whole beans circling the cup while you select. */
function OrbitBeans({ controls, count }: { controls: RefObject<LabControls>; count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const geometry = useMemo(() => createBeanGeometry(40), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const show = useRef(1)
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame(({ clock }, delta) => {
    const m = mesh.current
    if (!m) return
    show.current = damp(show.current, controls.current.step === 0 ? 1 : 0, 4, delta)
    m.visible = show.current > 0.01
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + t * 0.22
      const r = 2.35 + Math.sin(i * 2.3) * 0.22
      dummy.position.set(Math.cos(a) * r, 1.15 + Math.sin(a * 2 + i) * 0.34, Math.sin(a) * r)
      dummy.rotation.set(t * 0.4 + i, t * 0.3 + i * 2, i)
      dummy.scale.setScalar((0.17 + (i % 3) * 0.025) * show.current)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshPhysicalMaterial vertexColors roughness={0.4} clearcoat={0.4} />
    </instancedMesh>
  )
}

/** Fresh grounds sifting into the cup. */
function Grounds({ controls, count }: { controls: RefObject<LabControls>; count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const grains = useMemo(
    () => Array.from({ length: count }, () => ({ a: Math.random() * 7, r: Math.sqrt(Math.random()), phase: Math.random(), size: 0.012 + Math.random() * 0.026, speed: 0.35 + Math.random() * 0.4 })),
    [count],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const show = useRef(0)
  useFrame(({ clock }, delta) => {
    const m = mesh.current
    if (!m) return
    const { step } = controls.current
    show.current = damp(show.current, step === 1 ? 1 : 0, 5, delta)
    m.visible = show.current > 0.01
    if (!m.visible) return
    const t = clock.elapsedTime
    grains.forEach((g, i) => {
      const u = (g.phase + t * g.speed) % 1
      const spread = g.r * (1.25 - u * 0.75)
      dummy.position.set(Math.cos(g.a + u * 3) * spread, 4.2 - u * u * 3.6, Math.sin(g.a + u * 3) * spread)
      dummy.rotation.set(u * 8, g.a, u * 5)
      dummy.scale.setScalar(g.size * show.current)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#43210f" roughness={0.85} emissive="#0d0401" />
    </instancedMesh>
  )
}

function Stage({ controls, quality, mood, reduced }: { controls: RefObject<LabControls>; quality: Quality; mood: string; reduced: boolean }) {
  const cup = useRef<THREE.Group>(null)
  const key = useRef<THREE.PointLight>(null)
  const rim = useRef<THREE.PointLight>(null)
  const level = useRef(0.15)
  const head = useRef(0)
  const tail = useRef(0)
  const look = useRef(new THREE.Vector3(0, 1, 0))
  const surface = useRef({ y: 0.15, radius: 0, pour: 0 })
  const pour = useRef<PourState>({ head: 0, tail: 0, surfaceY: 0.2 })
  const target = useMemo(() => new THREE.Color(mood), [mood])

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.05)
    const c = controls.current
    const step = c.step
    c.spin += c.velocity
    c.velocity *= Math.pow(0.9, dt * 60)
    if (!reduced && Math.abs(c.velocity) < 0.001) c.spin += dt * 0.12
    if (cup.current) cup.current.rotation.y = damp(cup.current.rotation.y, c.spin - 0.5, 10, dt)

    const full = step >= 2
    level.current = damp(level.current, full ? 1.22 : 0.15, step === 2 ? 0.55 : 3, dt)
    const pouring = step === 2
    head.current = damp(head.current, pouring ? 1 : 0, pouring ? 3.5 : 1, dt)
    if (pouring) tail.current = 0
    else tail.current = damp(tail.current, 1, 3, dt)
    const radius = ceramicRadius(level.current)
    const running = pouring && level.current < 1.18
    surface.current = { y: level.current, radius: level.current > 0.2 ? radius : 0, pour: running ? 1 : 0 }
    pour.current = { head: pouring ? Math.min(1, head.current * 1.04) : 1, tail: running ? 0 : tail.current, surfaceY: level.current }
    if (step < 2) pour.current = { head: 0, tail: 0, surfaceY: 0.15 }

    const aspect = size.width / size.height
    const portrait = aspect < 0.9
    const shot = shots[step]
    const pull = portrait ? 0.92 / Math.max(aspect, 0.45) : aspect < 1.4 ? 1.2 : 1
    const shift = portrait ? 0 : -Math.min(1.9, aspect)
    const drop = portrait ? -0.25 : 0
    camera.position.set(
      damp(camera.position.x, shot.pos[0] + shift + c.px * 0.35, 2.4, dt),
      damp(camera.position.y, shot.pos[1] * pull - c.py * 0.25, 2.4, dt),
      damp(camera.position.z, shot.pos[2] * pull, 2.4, dt),
    )
    look.current.set(damp(look.current.x, shift, 2.4, dt), damp(look.current.y, shot.look + drop, 2.4, dt), 0)
    camera.lookAt(look.current)

    if (key.current) {
      key.current.position.set(damp(key.current.position.x, c.px * 5, 6, dt), damp(key.current.position.y, 3.5 - c.py * 2.5, 6, dt), 3)
      key.current.color.lerp(target, 1 - Math.exp(-5 * dt))
    }
    rim.current?.color.lerp(target, 1 - Math.exp(-5 * dt))
  })

  return (
    <>
      <ambientLight intensity={0.35} color="#6b442e" />
      <pointLight ref={key} intensity={55} position={[2, 3, 3]} />
      <pointLight ref={rim} intensity={45} position={[-3, 2.5, -3]} />
      <directionalLight intensity={0.9} position={[1, 5, 2]} color="#fff1de" />
      <Studio tint={mood} />
      <group ref={cup}>
        <CeramicCup />
        <CremaSurface state={surface} />
      </group>
      <CoffeeStream state={pour} radius={0.075} />
      <Splash state={pour} count={quality.low ? 30 : 70} />
      <OrbitBeans controls={controls} count={quality.low ? 12 : 20} />
      <Grounds controls={controls} count={quality.low ? 180 : 520} />
      <Steam position={[0, 1.25, 0]} strength={() => (controls.current.step === 3 ? 1.25 : controls.current.step === 2 ? 0.7 : 0)} />
      <Dust count={quality.low ? 90 : 260} opacity={() => 0.55} />
    </>
  )
}

export default function LabScene(props: { controls: RefObject<LabControls>; quality: Quality; mood: string; active: boolean; reduced: boolean }) {
  return (
    <Canvas
      frameloop={props.active ? 'always' : 'never'}
      dpr={props.quality.dpr}
      camera={{ fov: 32, position: [-1.6, 3.6, 8.2] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <Stage {...props} />
    </Canvas>
  )
}
