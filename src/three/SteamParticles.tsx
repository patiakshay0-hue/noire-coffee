import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import * as THREE from 'three'
import { noise, uvVertex } from './shaders'
import { useShader } from './useShader'

/** Vapour drawn with scrolling noise on camera-facing sheets. */
export function Steam({ strength, position }: { strength: () => number; position: [number, number, number] }) {
  const sheets = useMemo(
    () =>
      [0, 1, 2].map(
        (i) =>
          new THREE.ShaderMaterial({
            uniforms: { uTime: { value: 0 }, uStrength: { value: 0 }, uSeed: { value: i * 7.3 } },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            vertexShader: uvVertex,
            fragmentShader: `
                uniform float uTime, uStrength, uSeed; varying vec2 vUv;
                ${noise}
                void main(){
                  vec2 p = vUv;
                  p.x += sin(p.y * 5.0 - uTime * 0.9 + uSeed) * 0.12 * p.y;
                  float n = fbm(vec2(p.x * 4.0 + uSeed, p.y * 2.6 - uTime * 0.42));
                  float mask = smoothstep(0.0, 0.42, p.x) * smoothstep(1.0, 0.58, p.x) * smoothstep(0.0, 0.2, p.y) * smoothstep(1.0, 0.35, p.y);
                  float a = smoothstep(0.42, 0.82, n) * mask * uStrength * 0.22;
                  gl_FragColor = vec4(vec3(0.95, 0.86, 0.72), a);
                }`,
          }),
      ),
    [],
  )
  useEffect(() => () => sheets.forEach((m) => m.dispose()), [sheets])
  useFrame(({ clock }) => {
    const s = strength()
    for (const m of sheets) {
      m.uniforms.uTime.value = clock.elapsedTime
      m.uniforms.uStrength.value = s
    }
  })
  return (
    <group position={position}>
      {sheets.map((material, i) => (
        <Billboard key={i} position={[(i - 1) * 0.3, 1.15 + i * 0.12, 0]}>
          <mesh>
            <planeGeometry args={[1.5, 2.6]} />
            <primitive object={material} attach="material" />
          </mesh>
        </Billboard>
      ))}
    </group>
  )
}

/** Fine coffee dust hanging in the light. */
export function Dust({ count, opacity, color = '#e9b772', size = 34 }: { count: number; opacity: () => number; color?: string; size?: number }) {
  const dpr = useThree((s) => s.viewport.dpr)
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18
      pos[i * 3 + 1] = Math.random() * 10 - 3
      pos[i * 3 + 2] = (Math.random() - 0.65) * 12
      seed[i] = Math.random()
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1))
    return geo
  }, [count])
  const material = useShader(() => ({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uSize: { value: size }, uColor: { value: new THREE.Color(color) } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
          attribute float seed; uniform float uTime, uSize; varying float vSeed;
          void main(){
            vec3 p = position;
            p.y = mod(p.y + 3.0 + uTime * (0.05 + seed * 0.12), 10.0) - 3.0;
            p.x += sin(uTime * 0.2 + seed * 30.0) * 0.4;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * (0.3 + seed) / -mv.z;
            vSeed = seed;
          }`,
    fragmentShader: `
          uniform float uOpacity, uTime; uniform vec3 uColor; varying float vSeed;
          void main(){
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.05, d) * uOpacity * (0.25 + 0.55 * abs(sin(uTime * 0.6 + vSeed * 20.0)));
            gl_FragColor = vec4(uColor, a);
            #include <colorspace_fragment>
          }`,
  }))
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime
    material.uniforms.uOpacity.value = opacity()
    material.uniforms.uSize.value = size * dpr
  })
  return (
    <points geometry={geometry} frustumCulled={false}>
      <primitive object={material} attach="material" />
    </points>
  )
}
