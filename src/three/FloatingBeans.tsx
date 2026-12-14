import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createBeanGeometry } from './beanGeometry'
import { hero } from './heroState'

interface Bean {
  home: THREE.Vector3
  from: THREE.Vector3
  rot: THREE.Euler
  spin: THREE.Vector3
  scale: number
  delay: number
  phase: number
}

/** Beans placed close to the lens so depth of field gives a macro feel. */
const macro: [number, number, number, number][] = [
  [-3.1, -0.4, 4.2, 0.42],
  [3.0, 2.9, 2.6, 0.36],
  [-1.2, 3.4, 2.2, 0.26],
  [2.4, -0.9, 3.8, 0.3],
]

function makeBeans(count: number, narrow: boolean): Bean[] {
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const beans: Bean[] = []
  const add = (home: THREE.Vector3, scale: number) => {
    const from = home.clone().sub(new THREE.Vector3(0, 1, 0)).multiplyScalar(1.9).add(new THREE.Vector3(0, 2 - rnd() * 4, -3))
    beans.push({
      home,
      from,
      scale,
      rot: new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6),
      spin: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.55),
      delay: rnd() * 0.45,
      phase: rnd() * 6,
    })
  }
  for (const [x, y, z, s] of macro) add(new THREE.Vector3(narrow ? x * 0.45 : x, y, z), narrow ? s * 0.7 : s)
  while (beans.length < count) {
    const angle = rnd() * Math.PI * 2
    const radius = 2 + Math.pow(rnd(), 0.8) * (narrow ? 3.5 : 6)
    const z = Math.sin(angle) * radius * 0.8 - 1.2
    if (z > 3) continue
    add(new THREE.Vector3(Math.cos(angle) * radius, -0.4 + rnd() * 5.2, z), 0.11 + rnd() * 0.14)
  }
  return beans
}

export default function FloatingBeans({ count, segments, narrow }: { count: number; segments: number; narrow: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const geometry = useMemo(() => createBeanGeometry(segments), [segments])
  const beans = useMemo(() => makeBeans(count, narrow), [count, narrow])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    const t = clock.elapsedTime
    beans.forEach((b, i) => {
      const p = THREE.MathUtils.clamp((hero.beans - b.delay) / (1 - b.delay), 0, 1)
      const e = 1 - Math.pow(1 - p, 3)
      dummy.position.lerpVectors(b.from, b.home, e)
      dummy.position.y += Math.sin(t * 0.35 + b.phase) * 0.16 + hero.scroll * (1 + b.delay * 4)
      dummy.position.x *= 1 + hero.scroll * 0.5
      dummy.rotation.set(b.rot.x + b.spin.x * t, b.rot.y + b.spin.y * t, b.rot.z + b.spin.z * t)
      dummy.scale.setScalar(b.scale * e)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, beans.length]} frustumCulled={false}>
      <meshPhysicalMaterial vertexColors roughness={0.42} clearcoat={0.35} clearcoatRoughness={0.35} envMapIntensity={1.1} />
    </instancedMesh>
  )
}
