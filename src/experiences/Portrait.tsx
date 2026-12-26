import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdditiveBlending, MathUtils, Vector2 } from 'three'
import type { Group, ShaderMaterial } from 'three'

import { ContextLoss } from './ContextLoss'
import { supportsWebGL } from './webgl'
import { WebGLBoundary } from './WebGLBoundary'

const vertexShader = `
  uniform float tick;
  uniform vec2 cursor;
  uniform float scatter;
  attribute float light;
  varying float energy;
  void main(){
    vec3 p=position;
    float sweep=exp(-pow((p.y-sin(tick*.44)*1.65)*5.5,2.0));
    vec2 delta=p.xy-cursor;
    float response=exp(-dot(delta,delta)*5.0);
    p.xy += delta * response * .16;
    p.z += response*.07 + sin(p.x*6.0+tick)*.017 + sweep*.035 + scatter*sin(p.x*23.0+p.y*9.0)*.65;
    p.xy += scatter * vec2(sin(p.y*29.0+p.x*9.0), cos(p.x*25.0))*.27;
    energy=light*(.4+sweep*.67);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=1.3+light*2.05;
  }`
const fragmentShader = `
  varying float energy;
  void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.13,.67,1.,(1.0-smoothstep(.03,.5,r))*energy);
  }`
function Surface({
  pixels,
  resolution,
  scroll,
}: {
  pixels: ImageData
  resolution: number
  scroll: React.RefObject<number>
}) {
  const { camera, size } = useThree()
  useEffect(() => {
    if ('zoom' in camera) {
      camera.zoom = size.height / 4
      camera.updateProjectionMatrix()
    }
  }, [camera, size.height])
  const group = useRef<Group>(null)
  const shader = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ tick: { value: 0 }, scatter: { value: 0 }, cursor: { value: new Vector2(4, 4) } }),
    [],
  )
  const mesh = useMemo(() => {
    const positions: number[] = [],
      lights: number[] = []
    for (let y = 0; y < resolution; y++)
      for (let x = 0; x < resolution; x++) {
        const light = pixels.data[(y * resolution + x) * 4] / 255
        if (light < 0.15 || ((x * 1699 + y * 761) % 157) / 157 > light * 1.19) continue
        const px = (x / resolution - 0.5) * 4,
          py = (0.5 - y / resolution) * 4
        const face = Math.exp(-((px * 1.55) ** 2 + ((py - 0.12) * 2.5) ** 2))
        const shoulders = Math.exp(-((px * 0.88) ** 2 + ((py + 0.68) * 1.65) ** 2))
        positions.push(px, py, face * 0.34 + shoulders * 0.1 + light * 0.07)
        lights.push(light)
      }
    return { position: new Float32Array(positions), intensity: new Float32Array(lights) }
  }, [pixels, resolution])
  useFrame((state, delta) => {
    const node = group.current
    if (!node || !shader.current || document.hidden) return
    const { x, y } = state.pointer
    const tick = state.clock.elapsedTime
    node.rotation.y = MathUtils.damp(node.rotation.y, x * 0.19, 4, delta)
    node.rotation.x = MathUtils.damp(node.rotation.x, -y * 0.13, 4, delta)
    node.position.y = Math.sin(tick * 1.05) * 0.018
    shader.current.uniforms.tick.value = tick
    uniforms.cursor.value.set(
      MathUtils.lerp(uniforms.cursor.value.x, x * 2, 0.13),
      MathUtils.lerp(uniforms.cursor.value.y, y * 2, 0.13),
    )
    uniforms.scatter.value = MathUtils.damp(uniforms.scatter.value, scroll.current, 6, delta)
  })
  return (
    <group ref={group}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[mesh.position, 3]} />
          <bufferAttribute attach="attributes-light" args={[mesh.intensity, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={shader}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  )
}
export default function Portrait() {
  const source = useRef<HTMLDivElement>(null)
  const scroll = useRef(0)
  useEffect(() => {
    const move = () => {
      const section = source.current?.closest('.hero')
      if (section)
        scroll.current = MathUtils.clamp(-section.getBoundingClientRect().top / section.clientHeight, 0, 1)
    }
    window.addEventListener('scroll', move, { passive: true })
    move()
    return () => window.removeEventListener('scroll', move)
  }, [])
  const [pixels, setPixels] = useState<ImageData>()
  const [lost, setLost] = useState(false)
  const [active, setActive] = useState(!document.hidden)
  const resolution = navigator.hardwareConcurrency < 6 ? 154 : 225
  useEffect(() => {
    if (!supportsWebGL()) return
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = resolution
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.drawImage(img, 0, 0, resolution, resolution)
      setPixels(ctx.getImageData(0, 0, resolution, resolution))
    }
    img.src = '/images/akira-depth.webp'
    return () => {
      img.onload = null
    }
  }, [resolution])
  useEffect(() => {
    const changed = () => setActive(!document.hidden)
    document.addEventListener('visibilitychange', changed)
    return () => document.removeEventListener('visibilitychange', changed)
  }, [])
  if (!pixels || lost) return null
  return (
    <div className="portrait-canvas" aria-hidden="true" ref={source}>
      <WebGLBoundary>
        <Canvas
          orthographic
          camera={{ position: [0, 0, 6], zoom: 1 }}
          dpr={[1, 1.35]}
          frameloop={active ? 'always' : 'never'}
          gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        >
          <ContextLoss onLoss={() => setLost(true)} />
          <Surface pixels={pixels} resolution={resolution} scroll={scroll} />
        </Canvas>
      </WebGLBoundary>
    </div>
  )
}
