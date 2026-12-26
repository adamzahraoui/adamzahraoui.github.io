import { useEffect, useRef, useState } from 'react'
import { Line } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import type { Group } from 'three'
import { ContextLoss } from './ContextLoss'
import { supportsWebGL } from './webgl'
import { WebGLBoundary } from './WebGLBoundary'

const circles = [0, 1, 2].map((ring) =>
  Array.from({ length: 81 }, (_, index) => {
    const angle = (index / 80) * Math.PI * 2
    return new Vector3(Math.cos(angle) * (1.42 + ring * 0.35), Math.sin(angle) * (0.67 + ring * 0.13), 0)
  }),
)
function System({ selected, angle }: { selected: number; angle: number }) {
  const group = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  const target = 0.24 + (selected - 2) * 0.16 + angle * 0.46
  useEffect(() => {
    invalidate()
  }, [invalidate, target])
  useFrame((_, delta) => {
    const node = group.current
    if (!node) return
    node.rotation.y = MathUtils.damp(node.rotation.y, target, 7, Math.min(delta, 0.05))
    if (Math.abs(node.rotation.y - target) > 0.001) invalidate()
  })

  return (
    <group ref={group} rotation={[-0.39, 0.24, -0.22]}>
      <mesh rotation={[0.22, 0.38, 0.45]}>
        <octahedronGeometry args={[0.86, 0]} />
        <meshBasicMaterial color="#2278c1" wireframe transparent opacity={0.44} />
      </mesh>
      {circles.map((points, i) => (
        <Line
          key={i}
          points={points}
          rotation={[i * 0.27, i * 0.48, i * 0.38]}
          color={i === selected % 3 ? '#70cfff' : '#2871ae'}
          transparent
          opacity={i === selected % 3 ? 0.77 : 0.44}
          lineWidth={1}
        />
      ))}
    </group>
  )
}
export default function Orbit({ selected, angle }: { selected: number; angle: number }) {
  const [lost, setLost] = useState(false)
  if (lost || !supportsWebGL()) return null
  return (
    <div className="orbit-canvas" aria-hidden="true">
      <WebGLBoundary>
        <Canvas
          dpr={[1, 1.3]}
          frameloop="demand"
          fallback={null}
          camera={{ position: [0, 0, 5.7], fov: 46 }}
          gl={{ alpha: true, powerPreference: 'low-power' }}
        >
          <ContextLoss onLoss={() => setLost(true)} />
          <System selected={selected} angle={angle} />
        </Canvas>
      </WebGLBoundary>
    </div>
  )
}
