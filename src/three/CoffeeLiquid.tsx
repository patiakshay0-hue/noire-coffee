import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { noise, output } from './shaders'
import { useShader } from './useShader'

export interface PourState {
  head: number
  tail: number
  surfaceY: number
}

const liquidProps = { color: '#54260b', roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.4, emissive: '#2a1002', emissiveIntensity: 0.9 } as const

/** Espresso falling into the vessel: a wobbling tube revealed by its draw range. */
export function CoffeeStream({ state, radius = 0.06 }: { state: RefObject<PourState>; radius?: number }) {
  const SEG = 130
  const RAD = 12
  const { geometry, base, centres } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55, 6.5, -0.35),
      new THREE.Vector3(0.16, 4.2, -0.05),
      new THREE.Vector3(0.05, 2.2, 0),
      new THREE.Vector3(0.02, 0.1, 0.02),
    ])
    const geometry = new THREE.TubeGeometry(curve, SEG, radius, RAD, false)
    const base = Float32Array.from(geometry.attributes.position.array)
    const centres = Array.from({ length: SEG + 1 }, (_, i) => curve.getPointAt(i / SEG))
    return { geometry, base, centres }
  }, [radius])
  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(({ clock }) => {
    const { head, tail, surfaceY } = state.current
    let end = centres.findIndex((c) => c.y < surfaceY)
    if (end < 0) end = SEG
    const from = Math.floor(tail * end)
    const to = Math.floor(head * end)
    geometry.setDrawRange(from * RAD * 6, Math.max(0, to - from) * RAD * 6)
    if (to <= from) return
    const t = clock.elapsedTime
    const pos = geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i <= SEG; i++) {
      const c = centres[i]
      const swell = 1 + 0.24 * Math.sin(i * 0.42 - t * 17) + 0.14 * Math.sin(i * 0.17 - t * 9)
      const sway = Math.sin(i * 0.09 - t * 5) * 0.022
      for (let j = 0; j <= RAD; j++) {
        const v = i * (RAD + 1) + j
        pos.setXYZ(v, c.x + sway + (base[v * 3] - c.x) * swell, c.y + (base[v * 3 + 1] - c.y) * swell, c.z + (base[v * 3 + 2] - c.z) * swell)
      }
    }
    pos.needsUpdate = true
    geometry.computeVertexNormals()
  })

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <meshPhysicalMaterial {...liquidProps} />
    </mesh>
  )
}

/** Droplets thrown off where the stream lands. */
export function Splash({ state, count }: { state: RefObject<PourState>; count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const drops = useMemo(() => Array.from({ length: count }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, size: 0 })), [count])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((_, delta) => {
    const m = mesh.current
    if (!m) return
    const dt = Math.min(delta, 0.033)
    const { head, tail, surfaceY } = state.current
    const pouring = head > 0.98 && tail < 0.6
    let budget = 3
    drops.forEach((d, i) => {
      d.life -= dt
      if (d.life <= 0 && pouring && budget > 0 && Math.random() < 0.3) {
        budget--
        const a = Math.random() * Math.PI * 2
        const s = 0.25 + Math.random() * 0.85
        d.p.set(Math.cos(a) * 0.07, surfaceY, Math.sin(a) * 0.07)
        d.v.set(Math.cos(a) * s, 1 + Math.random() * 2.2, Math.sin(a) * s)
        d.life = 0.35 + Math.random() * 0.4
        d.size = 0.012 + Math.random() * 0.03
      }
      if (d.life > 0) {
        d.v.y -= 8 * dt
        d.p.addScaledVector(d.v, dt)
      }
      dummy.position.copy(d.p)
      dummy.scale.setScalar(d.life > 0 ? d.size * Math.min(1, d.life * 4) : 0)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshPhysicalMaterial {...liquidProps} color="#8a4616" />
    </instancedMesh>
  )
}

/** The crema: swirling tiger-striped foam on the surface. */
export function CremaSurface({ state, strength = 1 }: { state: RefObject<{ y: number; radius: number; pour: number }>; strength?: number }) {
  const mesh = useRef<THREE.Mesh>(null)
  const material = useShader(() => ({
    uniforms: { uTime: { value: 0 }, uPour: { value: 0 }, uGlow: { value: strength } },
    vertexShader: `
          varying vec2 vUv; uniform float uTime; uniform float uPour;
          void main(){
            vUv = uv;
            vec3 p = position;
            float r = length(p.xy);
            p.z += sin(r * 22.0 - uTime * 11.0) * 0.03 * uPour * (1.0 - r) + sin(p.x * 5.0 + uTime * 1.4) * 0.006 * (1.0 - r);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
    fragmentShader: `
          varying vec2 vUv; uniform float uTime; uniform float uPour; uniform float uGlow;
          ${noise}
          void main(){
            vec2 p = vUv * 2.0 - 1.0;
            float r = length(p);
            float a = atan(p.y, p.x) + r * 4.2 - uTime * 0.35;
            vec2 q = vec2(cos(a), sin(a)) * r * 2.6;
            float n = fbm(q + fbm(q * 1.7 + uTime * 0.06) * 1.4);
            vec3 dark = vec3(0.07, 0.022, 0.006);
            vec3 mid = vec3(0.33, 0.13, 0.028);
            vec3 light = vec3(0.68, 0.38, 0.12);
            vec3 col = mix(dark, mid, smoothstep(0.25, 0.55, n));
            col = mix(col, light, smoothstep(0.55, 0.78, n));
            float bubbles = step(0.82, vnoise(p * 46.0 + uTime * 0.15)) * smoothstep(0.62, 0.95, r);
            col += light * bubbles * 0.45;
            col = mix(col, light * 0.8, smoothstep(0.86, 1.0, r) * 0.6);
            col += light * uPour * smoothstep(0.35, 0.0, r) * (0.5 + 0.5 * sin(r * 40.0 - uTime * 14.0));
            gl_FragColor = vec4(col * (0.55 + 0.6 * uGlow), 1.0);
            ${output}
          }`,
  }))

  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    const s = state.current
    material.uniforms.uTime.value = clock.elapsedTime
    material.uniforms.uPour.value = s.pour
    m.visible = s.radius > 0.01
    m.position.y = s.y
    m.scale.set(s.radius, s.radius, 1)
  })

  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2}>
      <circleGeometry args={[1, 96]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}
/** The body of coffee seen through the glass. */
export function LiquidBody({ level, floor, height, bottom, top }: { level: RefObject<number>; floor: number; height: number; bottom: number; top: number }) {
  const geometry = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 72, 24, true).translate(0, 0.5, 0), [])
  const material = useShader(() => ({
    uniforms: { uLevel: { value: 0 }, uTime: { value: 0 }, uH: { value: height }, uRb: { value: bottom }, uRt: { value: top }, uFloor: { value: floor } },
    vertexShader: `
          uniform float uLevel, uH, uRb, uRt, uFloor;
          varying vec3 vNormalV; varying vec3 vViewV; varying float vDepth; varying vec2 vUv;
          void main(){
            float h = position.y * uLevel;
            float r = mix(uRb, uRt, h / uH) * 0.965;
            vec3 p = vec3(position.x * r, h + uFloor, position.z * r);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            vNormalV = normalize(normalMatrix * normal);
            vViewV = normalize(-mv.xyz);
            vDepth = uLevel - h;
            vUv = uv;
            gl_Position = projectionMatrix * mv;
          }`,
    fragmentShader: `
          uniform float uTime, uLevel;
          varying vec3 vNormalV; varying vec3 vViewV; varying float vDepth; varying vec2 vUv;
          ${noise}
          void main(){
            float facing = abs(dot(normalize(vNormalV), normalize(vViewV)));
            float swirl = fbm(vec2(vUv.x * 14.0 + sin(vDepth * 4.0 + uTime * 0.5), vDepth * 5.0 - uTime * 0.18));
            vec3 col = mix(vec3(0.028, 0.008, 0.002), vec3(0.16, 0.052, 0.01), swirl * smoothstep(1.1, 0.0, vDepth));
            float crema = smoothstep(0.2, 0.03, vDepth + (swirl - 0.5) * 0.14);
            col = mix(col, vec3(0.5, 0.24, 0.06), crema);
            col += vec3(0.35, 0.13, 0.03) * pow(1.0 - facing, 2.2);
            col *= step(0.005, uLevel);
            gl_FragColor = vec4(col, 1.0);
            ${output}
          }`,
  }))
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame(({ clock }) => {
    material.uniforms.uLevel.value = level.current
    material.uniforms.uTime.value = clock.elapsedTime
  })
  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <primitive object={material} attach="material" />
    </mesh>
  )
}

/** Three ribbons of coffee that wind around the vessel. */
export function SwirlRibbons({ draw }: { draw: () => number }) {
  const group = useRef<THREE.Group>(null)
  const SEG = 180
  const RAD = 10
  const geometries = useMemo(
    () =>
      [0, 1, 2].map((k) => {
        const points = Array.from({ length: 40 }, (_, i) => {
          const u = i / 39
          const a = (k * Math.PI * 2) / 3 + u * Math.PI * 1.7
          const r = 1.75 - 0.3 * Math.sin(u * Math.PI) + k * 0.12
          return new THREE.Vector3(Math.cos(a) * r, 0.05 + k * 0.22 + u * 1.7 + Math.sin(u * 9 + k) * 0.12, Math.sin(a) * r)
        })
        const curve = new THREE.CatmullRomCurve3(points)
        const geo = new THREE.TubeGeometry(curve, SEG, 0.055 - k * 0.009, RAD, false)
        const pos = geo.attributes.position as THREE.BufferAttribute
        const v = new THREE.Vector3()
        for (let i = 0; i <= SEG; i++) {
          const c = curve.getPointAt(i / SEG)
          const taper = Math.pow(Math.sin((i / SEG) * Math.PI), 0.8) * (1 + 0.35 * Math.sin(i * 0.21 + k))
          for (let j = 0; j <= RAD; j++) {
            const n = i * (RAD + 1) + j
            v.fromBufferAttribute(pos, n).sub(c).multiplyScalar(taper).add(c)
            pos.setXYZ(n, v.x, v.y, v.z)
          }
        }
        geo.computeVertexNormals()
        return geo
      }),
    [],
  )
  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries])

  useFrame((_, delta) => {
    const d = draw()
    geometries.forEach((g, k) => g.setDrawRange(0, Math.floor(THREE.MathUtils.clamp(d * 1.3 - k * 0.15, 0, 1) * SEG) * RAD * 6))
    if (group.current) group.current.rotation.y -= delta * 0.22
  })

  return (
    <group ref={group}>
      {geometries.map((g, i) => (
        <mesh key={i} geometry={g} frustumCulled={false}>
          <meshPhysicalMaterial {...liquidProps} color="#7b3c10" />
        </mesh>
      ))}
    </group>
  )
}
