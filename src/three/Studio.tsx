import { Environment, Lightformer } from '@react-three/drei'

/** An HDR studio built from light panels, so nothing has to be downloaded. */
export default function Studio({ tint = '#ffdcae' }: { tint?: string }) {
  return (
    <Environment resolution={256} frames={1} key={tint}>
      <Lightformer form="rect" intensity={3.2} color={tint} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[4, 3, 1]} />
      <Lightformer form="rect" intensity={2.6} color="#c57a4a" position={[-5, 1.5, 1]} rotation-y={Math.PI / 2} scale={[1.4, 5, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#fff0da" position={[5, 2, -1]} rotation-y={-Math.PI / 2} scale={[0.8, 5, 1]} />
      <Lightformer form="rect" intensity={1.2} color={tint} position={[2, 1, 6]} rotation-y={Math.PI} scale={[0.6, 3, 1]} />
      <Lightformer form="ring" intensity={1.5} color="#8a4a22" position={[0, 2, -6]} scale={2.5} />
    </Environment>
  )
}
