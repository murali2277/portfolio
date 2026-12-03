import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Html, MeshDistortMaterial, OrbitControls, Sparkles } from '@react-three/drei'
import { skillGroups } from '../data/portfolio'

const RADIUS = 2.75
const CAMERA_Z = 9

// Even spread of n points over a sphere (golden-angle spiral). Points for
// consecutive skills sit near each other, so each group forms a band.
function fibonacciSphere(n, r) {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (i / (n - 1)) * 2
    const ring = Math.sqrt(1 - y * y)
    const theta = golden * i
    return [Math.cos(theta) * ring * r, y * r, Math.sin(theta) * ring * r]
  })
}

const ITEMS = (() => {
  const flat = skillGroups.flatMap((g) => g.skills.map((name) => ({ name, group: g.id, color: g.color })))
  const points = fibonacciSphere(flat.length, RADIUS)
  return flat.map((item, i) => ({ ...item, position: points[i] }))
})()

const tmp = new THREE.Vector3()

function Cloud({ activeId, progressRef }) {
  const group = useRef(null)
  const anchors = useRef([])
  const labels = useRef([])
  const spin = useRef(0)

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const p = progressRef.current ?? 0

    // Slow idle spin, plus a full turn spread across the pinned scroll.
    spin.current += delta * 0.1
    const targetY = spin.current + p * Math.PI * 2
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3, delta)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, Math.sin(p * Math.PI) * 0.35 + state.pointer.y * 0.2, 3, delta)
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, -state.pointer.x * 0.12, 3, delta)

    // Fade and shrink labels on the far side of the sphere.
    const cam = state.camera.position
    const near = cam.length() - RADIUS
    for (let i = 0; i < ITEMS.length; i++) {
      const anchor = anchors.current[i]
      const el = labels.current[i]
      if (!anchor || !el) continue
      anchor.getWorldPosition(tmp)
      const t = THREE.MathUtils.clamp(1 - (tmp.distanceTo(cam) - near) / (RADIUS * 2), 0, 1)
      el.style.opacity = (0.1 + t * 0.9).toFixed(3)
      el.style.transform = `scale(${(0.62 + t * 0.5).toFixed(3)})`
    }
  })

  return (
    <group ref={group}>
      {ITEMS.map((item, i) => {
        const active = item.group === activeId
        return (
          <group key={item.name} position={item.position} ref={(el) => {
            anchors.current[i] = el
          }}>
            <Html center zIndexRange={[50, 0]} style={{ pointerEvents: 'none' }}>
              <span
                ref={(el) => {
                  labels.current[i] = el
                }}
                className={`orb-label${active ? ' is-active' : ''}`}
                style={{ '--c': item.color }}
              >
                {item.name}
              </span>
            </Html>
          </group>
        )
      })}
    </group>
  )
}

function Core({ color }) {
  const wire = useRef(null)
  const rings = useRef(null)
  const light = useRef(null)
  const target = useMemo(() => new THREE.Color(), [])

  useFrame((_, delta) => {
    target.set(color)
    // Ease every coloured part toward the active group's colour.
    const k = 1 - Math.exp(-4 * delta)
    wire.current?.material.color.lerp(target, k)
    light.current?.color.lerp(target, k)
    rings.current?.children.forEach((ring, i) => {
      ring.material.color.lerp(target, k)
      ring.rotation.z += delta * (i ? -0.25 : 0.18)
    })
    if (wire.current) {
      wire.current.rotation.y -= delta * 0.15
      wire.current.rotation.x += delta * 0.05
    }
  })

  return (
    <>
      <pointLight ref={light} position={[3, 3, 4]} intensity={60} distance={20} />
      <Float speed={1.4} rotationIntensity={0.5} floatIntensity={0.7}>
        <mesh>
          <icosahedronGeometry args={[1.05, 12]} />
          <MeshDistortMaterial color="#17171d" roughness={0.25} metalness={0.6} distort={0.38} speed={1.6} />
        </mesh>
        <mesh ref={wire}>
          <icosahedronGeometry args={[1.5, 1]} />
          <meshBasicMaterial wireframe transparent opacity={0.28} />
        </mesh>
      </Float>
      <group ref={rings}>
        <mesh rotation={[Math.PI / 2.3, 0.3, 0]}>
          <torusGeometry args={[RADIUS + 0.35, 0.006, 8, 160]} />
          <meshBasicMaterial transparent opacity={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 1.7, -0.5, 0]}>
          <torusGeometry args={[RADIUS + 0.6, 0.004, 8, 160]} />
          <meshBasicMaterial transparent opacity={0.2} />
        </mesh>
      </group>
    </>
  )
}

export default function SkillSphere({ activeId, progressRef, interactive, running }) {
  const active = skillGroups.find((g) => g.id === activeId) ?? skillGroups[0]

  return (
    <Canvas
      camera={{ position: [0, 0, CAMERA_Z], fov: 45 }}
      dpr={[1, 1.75]}
      frameloop={running ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[-4, 2, 3]} intensity={1.2} color="#9d7bff" />
      <Core color={active.color} />
      <Cloud activeId={active.id} progressRef={progressRef} />
      <Sparkles count={70} scale={[9, 9, 9]} size={1.8} speed={0.25} opacity={0.45} color={active.color} />
      <OrbitControls
        enabled={interactive}
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.45}
        enableDamping
        dampingFactor={0.06}
      />
    </Canvas>
  )
}
