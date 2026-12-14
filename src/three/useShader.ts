import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

/**
 * A ShaderMaterial the caller owns. Passing `uniforms` as a JSX prop lets the renderer
 * copy them, so per-frame writes would never reach the GPU.
 */
export function useShader(params: () => THREE.ShaderMaterialParameters) {
  const material = useMemo(() => new THREE.ShaderMaterial(params()), [])
  useEffect(() => () => material.dispose(), [material])
  return material
}
