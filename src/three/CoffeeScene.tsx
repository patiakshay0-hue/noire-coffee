import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, DepthOfField, EffectComposer, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import type { Quality } from '../hooks/device'
import { hero } from './heroState'
import { fresnelVertex, output, uvVertex } from './shaders'
import FloatingBeans from './FloatingBeans'
import { CoffeeStream, CremaSurface, LiquidBody, Splash, SwirlRibbons, type PourState } from './CoffeeLiquid'
import { GLASS, GlassVessel } from './EspressoCup'
import { Dust, Steam } from './SteamParticles'
import Studio from './Studio'
import { useShader } from './useShader'

const damp = THREE.MathUtils.damp
const lerp = THREE.MathUtils.lerp

function Rig({ reduced }: { reduced: boolean }) {
  const pointer = useRef({ x: 0, y: 0 })
  const look = useRef(new THREE.Vector3(0, 0.9, 0))
  const first = useRef(true)
  useEffect(() => {
    if (reduced) return
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [reduced])

  useFrame(({ camera, size, scene }, delta) => {
    const aspect = size.width / size.height
    const portrait = aspect < 0.9
    const distance = portrait ? Math.max(15.5, 9.8 / Math.max(aspect, 0.45)) : aspect < 1.4 ? 10.4 : 8.6
    const shift = portrait ? 0 : -Math.min(2, aspect * 1.12) * hero.reveal
    const x = shift + pointer.current.x * 0.3
    const y = lerp(2.7, 2.1, hero.dolly) - pointer.current.y * 0.2 + hero.scroll * 2.6
    const z = lerp(distance + 4.5, distance, hero.dolly) - hero.scroll * 2.2
    const ly = portrait ? 1.05 - distance * (aspect > 0.6 ? 0.17 : 0.15) * hero.reveal : 1.05
    const k = first.current ? 1000 : 3.5
    first.current = false
    camera.position.set(damp(camera.position.x, x, k, delta), damp(camera.position.y, y, k, delta), damp(camera.position.z, z, k, delta))
    look.current.set(damp(look.current.x, shift, k, delta), damp(look.current.y, ly, k, delta), 0)
    camera.lookAt(look.current)
    scene.environmentIntensity = 0.04 + hero.light * 0.96
  })
  return null
}

function Lights({ shadows }: { shadows: boolean }) {
  const spot = useRef<THREE.SpotLight>(null)
  const rim = useRef<THREE.PointLight>(null)
  const fill = useRef<THREE.PointLight>(null)
  const ambient = useRef<THREE.AmbientLight>(null)
  useFrame(() => {
    if (spot.current) spot.current.intensity = 150 * hero.light
    if (rim.current) rim.current.intensity = 40 * hero.light
    if (fill.current) fill.current.intensity = 14 * hero.light
    if (ambient.current) ambient.current.intensity = 0.25 * hero.light
  })
  return (
    <>
      <ambientLight ref={ambient} color="#5a3421" />
      <spotLight ref={spot} position={[1.2, 7, 2.5]} angle={0.55} penumbra={1} color="#ffd29a" castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <pointLight ref={rim} position={[-3.6, 2, -2.4]} color="#d8743a" />
      <pointLight ref={fill} position={[3.4, 0.8, 3]} color="#ffe6c4" />
    </>
  )
}

/** Visible shaft of light and the warm pool it leaves on the table. */
function Spotlight() {
  const beam = useShader(() => ({
    uniforms: { uLight: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: fresnelVertex,
    fragmentShader: `
            uniform float uLight; varying vec3 vNormalV; varying vec3 vViewV; varying vec2 vUv;
            void main(){
              float a = pow(abs(dot(normalize(vNormalV), normalize(vViewV))), 3.0) * smoothstep(0.02, 0.65, vUv.y) * 0.085 * uLight;
              gl_FragColor = vec4(1.0, 0.66, 0.33, a);
              ${output}
            }`,
  }))
  const pool = useShader(() => ({
    uniforms: { uLight: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: uvVertex,
    fragmentShader: `
            uniform float uLight; varying vec2 vUv;
            void main(){
              float d = length(vUv - 0.5) * 2.0;
              float a = pow(smoothstep(1.0, 0.0, d), 2.4) * 0.22 * uLight;
              a *= smoothstep(0.18, 0.34, d) * 0.6 + 0.4;
              gl_FragColor = vec4(0.85, 0.42, 0.14, a);
              ${output}
            }`,
  }))
  useFrame(() => {
    beam.uniforms.uLight.value = hero.light
    pool.uniforms.uLight.value = hero.light
  })
  return (
    <>
      <mesh position={[0, 4, -0.4]} renderOrder={1} material={beam}>
        <cylinderGeometry args={[0.35, 3, 8.4, 48, 1, true]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.175} material={pool}>
        <circleGeometry args={[6, 72]} />
      </mesh>
    </>
  )
}

function Vessel({ quality }: { quality: Quality }) {
  const group = useRef<THREE.Group>(null)
  const level = useRef(0)
  const surface = useRef({ y: GLASS.floor, radius: 0, pour: 0 })
  const pour = useRef<PourState>({ head: 0, tail: 0, surfaceY: GLASS.floor })

  useFrame((_, delta) => {
    const g = group.current
    if (!g) return
    g.visible = hero.vessel > 0.001
    g.position.y = -1.4 * (1 - hero.vessel)
    g.scale.setScalar(0.7 + 0.3 * hero.vessel)
    g.rotation.y += delta * 0.25
    level.current = hero.fill * 1.36
    const y = GLASS.floor + level.current
    const radius = level.current > 0.01 ? THREE.MathUtils.lerp(GLASS.bottom, GLASS.top, level.current / GLASS.height) * 0.965 : 0
    surface.current = { y, radius, pour: hero.head > 0.98 ? 1 - hero.tail : 0 }
    pour.current = { head: hero.head, tail: hero.tail, surfaceY: y }
  })

  return (
    <>
      <group ref={group}>
        <LiquidBody level={level} floor={GLASS.floor} height={GLASS.height} bottom={GLASS.bottom} top={GLASS.top} />
        <CremaSurface state={surface} />
        <GlassVessel />
      </group>
      <CoffeeStream state={pour} />
      <Splash state={pour} count={quality.low ? 40 : 130} />
      <Steam position={[0, 1.55, 0]} strength={() => Math.max(0, hero.fill - 0.4) * 1.6} />
    </>
  )
}

export default function CoffeeScene({ quality, active, reduced, onReady }: { quality: Quality; active: boolean; reduced: boolean; onReady: () => void }) {
  const [degraded, setDegraded] = useState(false)
  const effects = !quality.low && !degraded

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={degraded ? 1 : quality.dpr}
      shadows={quality.low ? false : 'percentage'}
      camera={{ fov: 32, position: [0, 2.7, 13], near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={() => requestAnimationFrame(() => requestAnimationFrame(onReady))}
      aria-hidden="true"
    >
      <color attach="background" args={['#070504']} />
      <fog attach="fog" args={['#070504', 14, 40]} />
      <PerformanceMonitor onDecline={() => setDegraded(true)} flipflops={1} />
      <Rig reduced={reduced} />
      <Lights shadows={!quality.low} />
      <Studio />
      <Spotlight />
      <Vessel quality={quality} />
      <SwirlRibbons draw={() => hero.ribbons} />
      <FloatingBeans count={quality.low ? 30 : 80} segments={quality.low ? 40 : 64} narrow={quality.low} />
      <Dust count={quality.low ? 260 : 900} opacity={() => hero.dust} />
      {effects && (
        <EffectComposer multisampling={4}>
          <DepthOfField target={[0, 1, 0]} focalLength={0.045} bokehScale={3.2} height={520} />
          <Bloom mipmapBlur intensity={0.6} luminanceThreshold={0.62} luminanceSmoothing={0.3} />
          <Vignette offset={0.25} darkness={0.72} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
