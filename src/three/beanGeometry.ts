import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** A roasted coffee bean: domed back, flatter face and the S-shaped centre cut. */
export function createBeanGeometry(segments: number) {
  const sphere = new THREE.SphereGeometry(1, segments, Math.round(segments * 0.7))
  sphere.deleteAttribute('uv')
  sphere.deleteAttribute('normal')
  const geo = mergeVertices(sphere, 1e-4)
  sphere.dispose()

  const pos = geo.attributes.position as THREE.BufferAttribute
  const colors = new Float32Array(pos.count * 3)
  const skin = new THREE.Color('#4a2311')
  const oil = new THREE.Color('#7a4020')
  const cut = new THREE.Color('#160803')
  const c = new THREE.Color()

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) * 0.74
    const y = pos.getY(i)
    let z = pos.getZ(i) * 0.54
    let crease = 0
    if (z > 0) {
      z *= 0.62
      const line = 0.11 * Math.sin(y * 2.8)
      crease = Math.exp(-((x - line) ** 2) / 0.005) * Math.max(0, 1 - y * y)
      z -= 0.2 * crease
    }
    const grain = Math.sin(x * 23 + y * 17) * Math.sin(y * 29 - z * 31)
    z *= 1 + grain * 0.015
    pos.setXYZ(i, x * (1 + grain * 0.012), y, z)
    c.copy(skin).lerp(oil, Math.max(0, grain) * 0.6).lerp(cut, Math.min(1, crease * 1.3))
    c.toArray(colors, i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}
