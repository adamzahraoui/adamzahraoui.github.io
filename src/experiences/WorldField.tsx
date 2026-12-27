import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { AdditiveBlending, MathUtils, Vector2 } from 'three'
import type { Group, ShaderMaterial } from 'three'
import { ContextLoss } from './ContextLoss'
import { WebGLBoundary } from './WebGLBoundary'
import { webGLTier } from './webgl'
import type { FieldSignals } from './field-state'

const vertex = `
  attribute vec3 constellation;
  attribute vec3 exhibition;
  attribute vec3 core;
  attribute float seed;
  uniform float clock;
  uniform float chapter;
  uniform float energy;
  uniform vec2 fieldPointer;
  varying float tone;
  varying float twinkle;
  void main() {
    vec3 a = mix(position, constellation, smoothstep(0.0, 1.0, chapter));
    a = mix(a, exhibition, smoothstep(1.0, 2.0, chapter));
    a = mix(a, core, smoothstep(2.0, 3.0, chapter));
    float closing = smoothstep(3.0, 4.0, chapter);
    a = mix(a, a * vec3(1.36, .46, .8), closing);
    float cycle = seed * 31.4159 + clock * (.38 + energy * .6);
    a.z += sin(a.x * 3.7 + cycle) * (.10 + energy * .13);
    a.xy *= 1.0 + sin(cycle) * (.022 + energy * .035);
    vec2 away = a.xy - fieldPointer;
    a.xy += away * exp(-dot(away,away) * 3.0) * (.20 + energy * .12);
    vec4 view = modelViewMatrix * vec4(a, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp((3.6 + seed * 3.4) / -view.z, 1.0, 2.7);
    tone = seed;
    twinkle = .49 + .31 * sin(cycle);
  }
`
const fragment = `
  varying float tone;
  varying float twinkle;
  uniform float transparency;
  void main() {
    float radius = length(gl_PointCoord - vec2(.5));
    float soft = 1.0 - smoothstep(.15, .5, radius);
    vec3 ink = mix(vec3(.13,.31,1.0), vec3(.63,.89,1.0), tone*tone);
    gl_FragColor = vec4(ink, soft * twinkle * transparency);
  }
`

function positions(count: number) {
  const position = new Float32Array(count * 3)
  const constellation = new Float32Array(count * 3)
  const exhibition = new Float32Array(count * 3)
  const core = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const tau = Math.PI * 2
  const fraction = (x: number) => x - Math.floor(x)
  for (let i = 0; i < count; i++) {
    const random = fraction(i * 0.754877666 + 0.54)
    const jitter = fraction(i * 0.56984029)
    const grain = fraction(i * 0.329873)
    const t = i / count
    const arc = random * tau
    const rib = (i % 23) / 22 - 0.5
    const p = i * 3
    // The aperture is built from parallel ribbons running around an oblique opening.
    const s = (t - 0.5) * 5.4
    position.set(
      [
        s,
        Math.sin(s * 1.25 + rib * 2.1) * (0.6 + t * 0.6) + rib * 0.82,
        Math.cos(s * 1.25 + rib * 2.9) * 0.76,
      ],
      p,
    )
    // Six distinct domains, each with a cluster and an outgoing trace.
    const domain = i % 6
    const bearing = (domain * tau) / 6
    const width = grain * 0.72
    const distance = 0.27 + (t % 0.19) * 7
    constellation.set(
      [
        Math.cos(bearing) * distance + Math.cos(arc) * width,
        Math.sin(bearing) * distance * 0.72 + Math.sin(arc) * width,
        (jitter - 0.5) * 1.55 + Math.cos(bearing),
      ],
      p,
    )
    exhibition.set(
      [(random - 0.5) * 4.65, ((i % 5) - 2) * 0.42 + Math.sin(arc) * 0.06, (jitter - 0.5) * 2.85],
      p,
    )
    const phi = t * tau * 5.1
    const tube = Math.cos(arc) * 0.42 + 1.08
    core.set([Math.cos(phi) * tube, Math.sin(phi) * tube, Math.sin(arc) * 0.45 + rib * 0.32], p)
    seeds[i] = random
  }
  return { position, constellation, exhibition, core, seed: seeds }
}

const chapters = [
  { id: 'home', chapter: 0, x: 0.55, y: -0.05, scale: 1.38, opacity: 0.85 },
  { id: 'about', chapter: 0.38, x: 0.45, y: -0.2, scale: 1.12, opacity: 0.21 },
  { id: 'skills', chapter: 1, x: -0.46, y: -0.02, scale: 1.4, opacity: 0.56 },
  { id: 'work', chapter: 2, x: 0.52, y: 0.03, scale: 1.37, opacity: 0.24 },
  { id: 'journey', chapter: 2.3, x: 0.53, y: 0, scale: 1.25, opacity: 0.22 },
  { id: 'assistant', chapter: 3, x: -0.47, y: 0, scale: 1.1, opacity: 0.69 },
  { id: 'github', chapter: 3.4, x: 0.72, y: -0.15, scale: 1.11, opacity: 0.22 },
  { id: 'contact', chapter: 4, x: 0.33, y: -0.24, scale: 1.47, opacity: 0.36 },
] as const

function Field({ signals, count }: { signals: RefObject<FieldSignals>; count: number }) {
  const group = useRef<Group>(null)
  const material = useRef<ShaderMaterial>(null)
  const input = useRef({ x: 0, y: 0, phase: 0 })
  const { viewport } = useThree()
  const attributes = useMemo(() => positions(count), [count])
  const uniforms = useMemo(
    () => ({
      clock: { value: 0 },
      chapter: { value: 0 },
      energy: { value: 0 },
      transparency: { value: 0.85 },
      fieldPointer: { value: new Vector2(7, 7) },
    }),
    [],
  )
  useEffect(() => {
    let raf = 0
    function measure() {
      raf = 0
      // Blend between section entry points. Long sections hold their composition.
      const guide = Math.min(innerHeight * 0.47, 390)
      let phase = 0
      chapters.forEach(({ id }, index) => {
        const target = document.getElementById(id)
        if (!target || index === 0) return
        const top = target.getBoundingClientRect().top
        phase = Math.max(phase, index - 1 + MathUtils.smoothstep(guide - top, -170, 180))
      })
      input.current.phase = phase
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    const point = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      input.current.x = (event.clientX / innerWidth) * 2 - 1
      input.current.y = 1 - (event.clientY / innerHeight) * 2
    }
    const reset = () => {
      input.current.x = 0
      input.current.y = 0
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('pointermove', point, { passive: true })
    document.documentElement.addEventListener('pointerleave', reset)
    const layout = new ResizeObserver(schedule)
    const main = document.getElementById('main')
    if (main) layout.observe(main)
    measure()
    return () => {
      cancelAnimationFrame(raf)
      layout.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('pointermove', point)
      document.documentElement.removeEventListener('pointerleave', reset)
    }
  }, [])
  useFrame(({ camera, clock }, dt) => {
    if (!group.current || !material.current) return
    const { x, y, phase } = input.current
    const first = chapters[Math.floor(phase)]
    const second = chapters[Math.min(Math.ceil(phase), chapters.length - 1)]
    const step = phase % 1
    const value = (key: 'x' | 'y' | 'chapter' | 'scale' | 'opacity') =>
      MathUtils.lerp(first[key], second[key], step)
    const delta = Math.min(dt, 0.055)
    const ease = (current: number, target: number) => MathUtils.damp(current, target, 5, delta)
    const chapter = value('chapter')
    const coreState = signals.current.core
    const emphasis =
      chapter >= 2.75 && chapter < 3.35
        ? { idle: 0, listening: 0.34, processing: 1, responding: 0.66 }[coreState]
        : 0
    const skillsWeight = Math.max(0, 1 - Math.abs(chapter - 1) * 2)
    uniforms.clock.value = clock.elapsedTime % 1200
    uniforms.chapter.value = ease(uniforms.chapter.value, chapter)
    uniforms.energy.value = ease(uniforms.energy.value, emphasis)
    uniforms.transparency.value = ease(
      uniforms.transparency.value,
      value('opacity') * (signals.current.list ? 1 - skillsWeight * 0.8 : 1),
    )
    uniforms.fieldPointer.value.set(x * 3.5, y * 3)
    const scene = group.current
    scene.position.x = ease(scene.position.x, value('x') * viewport.width * 0.39)
    scene.position.y = ease(scene.position.y, value('y') * viewport.height * 0.38)
    const scale = value('scale') * (1 + emphasis * 0.1)
    scene.scale.setScalar(ease(scene.scale.x, scale))
    scene.rotation.z = ease(
      scene.rotation.z,
      0.4 - chapter * 0.2 + signals.current.category * 0.17 * skillsWeight,
    )
    scene.rotation.y = ease(scene.rotation.y, x * 0.18 + signals.current.angle * 0.36 * skillsWeight)
    camera.position.x = ease(camera.position.x, x * 0.38)
    camera.position.y = ease(camera.position.y, y * 0.25)
    camera.lookAt(0, 0, 0)
  })
  return (
    <group ref={group}>
      <points frustumCulled={false}>
        <bufferGeometry>
          {Object.entries(attributes).map(([key, value]) => (
            <bufferAttribute key={key} attach={'attributes-' + key} args={[value, key === 'seed' ? 1 : 3]} />
          ))}
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertex}
          fragmentShader={fragment}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  )
}

export default function WorldField({ signals }: { signals: RefObject<FieldSignals> }) {
  const [lost, setLost] = useState(false)
  const [visible, setVisible] = useState(!document.hidden)
  const [tier, setTier] = useState<ReturnType<typeof webGLTier>>('unavailable')
  useEffect(() => {
    setTier(webGLTier())
    const change = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  if (tier === 'unavailable' || lost) return null
  const limited = tier === 'low'
  return (
    <div className="world-field" aria-hidden="true">
      <WebGLBoundary>
        <Canvas
          camera={{ position: [0, 0, 7.1], fov: 50, near: 0.1, far: 30 }}
          dpr={limited ? 0.6 : [1, 1.35]}
          gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
          frameloop={visible ? 'always' : 'never'}
        >
          <ContextLoss onLoss={() => setLost(true)} />
          <Field signals={signals} count={limited ? 1100 : 2500} />
        </Canvas>
      </WebGLBoundary>
    </div>
  )
}
