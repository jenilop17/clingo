import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { MotionValue } from 'motion/react'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const { damp, lerp, clamp } = THREE.MathUtils
const BG = '#07080D'
const AMBER = '#FFB547'
// Eased 0..1 ramp between two progress values.
const seg = (p: number, a: number, b: number) => THREE.MathUtils.smootherstep(p, a, b)

function roundedSlab(w: number, h: number, r: number, depth: number) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(w / 2 - r, -h / 2)
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r)
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  s.lineTo(-w / 2 + r, h / 2)
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  s.lineTo(-w / 2, -h / 2 + r)
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 })
  g.translate(0, 0, -depth / 2)
  return g
}

// Deterministic pseudo random so the field is stable between renders.
function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
}

function World({ progress, mobile }: { progress: MotionValue<number>; mobile: boolean }) {
  const { invalidate, gl, scene, camera, size } = useThree()
  const sp = useRef(progress.get())
  const idle = useRef(0)
  const root = useRef<THREE.Group>(null)
  const pair = useRef<THREE.Group>(null)
  const founder = useRef<THREE.Group>(null)
  const investor = useRef<THREE.Group>(null)
  const track = useRef<THREE.Mesh>(null)
  const fill = useRef<THREE.Mesh>(null)
  const key = useRef<THREE.DirectionalLight>(null)
  const tileRefs = useRef<(THREE.Mesh | null)[]>([])

  const m = mobile ? 1.5 : 1 // camera pull back on small screens
  const R = mobile ? 0.68 : 0.85 // ring radius (mobile = 0.8 scale)
  const slab = useMemo(() => roundedSlab(0.6, 0.4, 0.07, 0.05), [])
  const tiles = useMemo(() => {
    const r = rng(7)
    return Array.from({ length: mobile ? 30 : 60 }, () => ({
      p: [(r() - 0.5) * 26, (r() - 0.5) * 12, -2 - r() * 14] as const,
      rot: [(r() - 0.5) * 0.5, (r() - 0.5) * 0.7, (r() - 0.5) * 0.6] as const,
      drift: [(r() - 0.5) * 3, (r() - 0.5) * 2] as const,
      s: 0.8 + r() * 0.8,
    }))
  }, [mobile])

  useEffect(() => progress.on('change', () => invalidate()), [progress, invalidate])

  // Soft studio reflections so the metal has something to reflect (no network HDR).
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl)
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    scene.environmentIntensity = 0.35
    invalidate()
    return () => {
      scene.environment = null
      env.dispose()
      pm.dispose()
    }
  }, [gl, scene, invalidate])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const target = progress.get()
    sp.current = damp(sp.current, target, 3.5, dt) // weighted: lags the scroll, then settles
    const p = sp.current
    if (Math.abs(target - p) > 0.0003) invalidate()
    else sp.current = target

    // Idle turn only while chapter 0 is untouched; frozen once scrolling starts.
    if (p < 0.012 && target < 0.012) {
      idle.current += dt
      invalidate()
    }

    const aspect = size.width / size.height
    const U = 0.728 * 10 * m * aspect // visible world width at the reference distance
    const V = 0.728 * 10 * m
    const t1 = seg(p, 0.2, 0.46)
    const rot = seg(p, 0.48, 0.58) // investor turns 90 degrees
    const t2 = seg(p, 0.54, 0.72) // links close
    const t3 = seg(p, 0.76, 0.95) // slide left
    const bar = seg(p, 0.8, 0.9)
    const fillT = seg(p, 0.86, 1)

    // Stage placement: scene lives in the calm half (right on desktop, bottom on mobile).
    root.current!.position.set(mobile ? 0 : 0.31 * U, mobile ? -0.37 * V : 0, 0)

    const a0 = (mobile ? 0.25 : 0.11) * U
    const d = lerp(lerp(a0, 1.2 * R, t1), 0.5 * R, t2)
    const pairX = lerp(0, -0.15 * U, t3)
    pair.current!.position.x = pairX
    pair.current!.rotation.set(lerp(0.12, 0.38, t2), lerp(-0.15, 0.5, t2), 0)
    founder.current!.position.set(-d, 0.5 * (1 - t1) * R, 0)
    investor.current!.position.set(d, -0.45 * (1 - t1) * R, 0)
    const iF = Math.sin(idle.current * 0.55 + 0.8) * 0.5
    const iI = Math.sin(idle.current * 0.45 + 2.1) * 0.5
    founder.current!.rotation.y = iF * (1 - t1)
    investor.current!.rotation.x = iI * (1 - t1) + rot * Math.PI * 0.5

    // Funding bar to the right of the joined rings.
    const L = (mobile ? 0.3 : 0.16) * U
    const x0 = -0.15 * U + 1.5 * R + 0.35
    const sx = (w: number) => Math.max(w, 0.002) / 0.6 // slab is 0.6 x 0.4 x 0.05
    const sy = 0.24 / 0.4
    track.current!.visible = bar > 0.001
    track.current!.scale.set(sx(L * bar), sy, 2)
    track.current!.position.set(x0 + (L * bar) / 2, 0, 0)
    const fl = L * 0.55 * fillT // 412K of 750K
    fill.current!.visible = fillT > 0.001
    fill.current!.scale.set(sx(fl), sy, 2.4)
    fill.current!.position.set(x0 + fl / 2, 0, 0.01)

    // Light and camera.
    key.current!.intensity = 1.4 + 1.0 * seg(p, 0.48, 0.62) - 0.4 * seg(p, 0.7, 0.9)
    const dist = m * lerp(lerp(12, 10, t1), 10.5, t3)
    camera.position.set(0, lerp(0.8, 0.3, t3), dist)
    camera.lookAt(0, 0, 0)

    // Tiles drift with scroll, and warm up near the rings' path.
    const warm = seg(p, 0.15, 0.4)
    const fx = pairX - d
    const ix = pairX + d
    for (let i = 0; i < tiles.length; i++) {
      const mesh = tileRefs.current[i]
      if (!mesh) continue
      const t = tiles[i]
      const x = t.p[0] + t.drift[0] * p
      const y = t.p[1] + t.drift[1] * p
      mesh.position.set(x, y, t.p[2])
      const dF = Math.hypot(x - fx, y - founder.current!.position.y)
      const dI = Math.hypot(x - ix, y - investor.current!.position.y)
      const near = clamp(1 - Math.min(dF, dI) / 4.5, 0, 1)
      const depth = 1 - (-t.p[2] / 16) * 0.5
      ;(mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.6 * warm * near * near * depth
    }
  })

  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 16 * m, 40 * m]} />
      <ambientLight intensity={0.25} />
      <directionalLight ref={key} color="#FFD29A" position={[4, 5, 7]} intensity={1.4} />
      <directionalLight color="#7A8296" position={[-5, 2, -4]} intensity={1.2} />

      <group ref={root}>
        {tiles.map((t, i) => (
          <mesh key={i} ref={(el) => { tileRefs.current[i] = el }} geometry={slab} rotation={[...t.rot]} scale={t.s}>
            <meshStandardMaterial color="#1A1E28" roughness={0.8} emissive={AMBER} emissiveIntensity={0} />
          </mesh>
        ))}
        <group ref={pair}>
          <group ref={founder} scale={R}>
            <mesh>
              <torusGeometry args={[1, 0.17, 48, 128]} />
              <meshStandardMaterial color={AMBER} metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
          <group ref={investor} scale={R}>
            <mesh>
              <torusGeometry args={[1, 0.17, 48, 128]} />
              <meshStandardMaterial color="#EEF0F5" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        </group>
        <mesh ref={track} geometry={slab} visible={false}>
          <meshBasicMaterial color="#232837" toneMapped={false} />
        </mesh>
        <mesh ref={fill} geometry={slab} visible={false}>
          <meshBasicMaterial color={AMBER} toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}

export default function Scene({ progress, mobile }: { progress: MotionValue<number>; mobile: boolean }) {
  return (
    <Canvas frameloop="demand" dpr={[1, 1.75]} camera={{ fov: 40, near: 0.1, far: 80, position: [0, 0.8, 12] }} aria-hidden>
      <World progress={progress} mobile={mobile} />
    </Canvas>
  )
}
