import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { fresnelVertex, output } from './shaders'

const lathe = (points: [number, number][], segments = 80) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments)

function useDisposable<T extends THREE.BufferGeometry>(factory: () => T) {
  const geo = useMemo(factory, [])
  useEffect(() => () => geo.dispose(), [geo])
  return geo
}

export const GLASS = { height: 1.7, floor: 0.16, bottom: 0.68, top: 0.93 }

/** Clear tumbler with a champagne lip on a dark stone coaster. */
export function GlassVessel() {
  const wall = useDisposable(() => lathe([[0.001, 0], [0.7, 0], [0.75, 0.05], [0.99, 1.72], [0.955, 1.74], [0.935, 1.7]]))
  return (
    <group>
      <mesh geometry={wall} renderOrder={3}>
        <meshPhysicalMaterial color="#fff1dc" transparent opacity={0.1} roughness={0.02} clearcoat={1} envMapIntensity={3.2} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={wall} renderOrder={4} scale={1.003}>
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={fresnelVertex}
          fragmentShader={`
            varying vec3 vNormalV; varying vec3 vViewV;
            void main(){
              float f = pow(1.0 - abs(dot(normalize(vNormalV), normalize(vViewV))), 3.0);
              gl_FragColor = vec4(vec3(1.0, 0.72, 0.42) * f, f * 0.75);
              ${output}
            }`}
        />
      </mesh>
      <mesh position-y={0.075}>
        <cylinderGeometry args={[0.7, 0.69, 0.13, 72]} />
        <meshPhysicalMaterial color="#d9b98c" transparent opacity={0.22} roughness={0.05} clearcoat={1} envMapIntensity={3} depthWrite={false} />
      </mesh>
      <mesh position-y={1.725} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.972, 0.017, 16, 120]} />
        <meshStandardMaterial color="#e3c58e" metalness={1} roughness={0.18} />
      </mesh>
      <mesh position-y={-0.09}>
        <cylinderGeometry args={[1.45, 1.5, 0.16, 96]} />
        <meshPhysicalMaterial color="#0d0907" metalness={0.6} roughness={0.28} clearcoat={1} />
      </mesh>
      <mesh position-y={-0.008} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.45, 0.012, 12, 140]} />
        <meshStandardMaterial color="#c07c55" metalness={1} roughness={0.25} />
      </mesh>
    </group>
  )
}

/** Inside radius of the ceramic cup at height y. */
export function ceramicRadius(y: number) {
  const profile: [number, number][] = [[0.15, 0.3], [0.19, 0.55], [0.45, 0.8], [0.95, 0.915], [1.36, 0.945]]
  if (y <= profile[0][0]) return 0
  for (let i = 1; i < profile.length; i++) {
    const [y0, r0] = profile[i - 1]
    const [y1, r1] = profile[i]
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0)
  }
  return profile[profile.length - 1][1]
}

/** Glazed obsidian espresso cup and saucer. */
export function CeramicCup() {
  const cup = useDisposable(() =>
    lathe([[0.001, 0], [0.55, 0], [0.63, 0.08], [0.9, 0.45], [1.01, 0.95], [1.045, 1.36], [1.015, 1.4], [0.975, 1.37], [0.945, 0.95], [0.83, 0.45], [0.58, 0.19], [0.001, 0.14]]),
  )
  const saucer = useDisposable(() => lathe([[0.001, -0.14], [1.15, -0.14], [1.72, 0.04], [1.78, 0.09], [1.72, 0.11], [1.15, -0.02], [0.66, -0.04], [0.6, 0.005], [0.001, 0.005]]))
  const glaze = { color: '#3a2a22', roughness: 0.24, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 2.6 }
  return (
    <group>
      <mesh geometry={cup}>
        <meshPhysicalMaterial {...glaze} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={saucer}>
        <meshPhysicalMaterial {...glaze} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[1.01, 0.78, 0]} rotation-z={-Math.PI * 0.6}>
        <torusGeometry args={[0.36, 0.085, 20, 64, Math.PI * 1.2]} />
        <meshPhysicalMaterial {...glaze} />
      </mesh>
      <mesh position-y={1.395} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.012, 0.022, 16, 140]} />
        <meshStandardMaterial color="#e3c58e" metalness={1} roughness={0.16} />
      </mesh>
      <mesh position-y={0.095} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.75, 0.013, 12, 160]} />
        <meshStandardMaterial color="#e3c58e" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  )
}
