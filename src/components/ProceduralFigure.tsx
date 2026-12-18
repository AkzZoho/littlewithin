import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { Box3, BufferGeometry, Float32BufferAttribute, Quaternion, Vector3, type Group } from 'three'
import type { StageForm } from '../data/stages'

// Colors match the week 20 sculpture's materials (see scripts/generate-illustration.py).
const skin = '#c78874'
const crease = '#a9635a'
const warm = '#be7b6d'
const up = new Vector3(0, 1, 0)
type Point = [number, number, number]

function Blob({ at, size, color = skin, opacity = 1 }: { at: Point; size: Point; color?: string; opacity?: number }) {
  return <mesh position={at} scale={size}>
    <sphereGeometry args={[1, 32, 24]} />
    <meshStandardMaterial color={color} roughness={0.6} transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1} />
  </mesh>
}

/** A rounded segment between two points, like a limb. */
function Segment({ from, to, radius, color = skin }: { from: Point; to: Point; radius: number; color?: string }) {
  const { position, quaternion, length } = useMemo(() => {
    const start = new Vector3(...from)
    const direction = new Vector3(...to).sub(start)
    return {
      position: start.add(direction.clone().multiplyScalar(0.5)),
      quaternion: new Quaternion().setFromUnitVectors(up, direction.clone().normalize()),
      length: direction.length(),
    }
  }, [from, to])
  return <mesh position={position} quaternion={quaternion} scale={[radius, length / 2 + radius * 0.6, radius]}>
    <sphereGeometry args={[1, 28, 20]} />
    <meshStandardMaterial color={color} roughness={0.6} />
  </mesh>
}

function fibonacciSphere(count: number, radius: number): Point[] {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - (index / Math.max(1, count - 1)) * 2
    const ring = Math.sqrt(1 - y * y)
    const angle = golden * index
    return [Math.cos(angle) * ring * radius, y * radius, Math.sin(angle) * ring * radius]
  })
}

function Cells({ cells, hollow }: { cells: number; hollow: boolean }) {
  if (!hollow) {
    return <>{fibonacciSphere(cells, 0.33).map((at, index) => <Blob key={index} at={at} size={[0.24, 0.24, 0.24]} color={warm} />)}</>
  }
  return <>
    <Blob at={[0, 0, 0]} size={[0.8, 0.8, 0.8]} color={warm} opacity={0.28} />
    {fibonacciSphere(cells, 0.74).map((at, index) => <Blob key={index} at={at} size={[0.13, 0.13, 0.1]} color={warm} opacity={0.85} />)}
    {fibonacciSphere(7, 0.16).map(([x, y, z], index) => <Blob key={`inner-${index}`} at={[x - 0.38, y + 0.18, z]} size={[0.16, 0.16, 0.16]} />)}
  </>
}

/** A smooth tube along a planar arc whose radius changes from head to tail. */
function arcTube(points: { x: number; y: number; r: number }[], sides = 28) {
  const positions: number[] = []
  const indices: number[] = []
  points.forEach((point, index) => {
    const next = points[Math.min(points.length - 1, index + 1)]
    const previous = points[Math.max(0, index - 1)]
    const tangent = new Vector3(next.x - previous.x, next.y - previous.y, 0).normalize()
    const normal = new Vector3(-tangent.y, tangent.x, 0)
    for (let side = 0; side < sides; side++) {
      const angle = (side / sides) * Math.PI * 2
      positions.push(
        point.x + normal.x * Math.cos(angle) * point.r,
        point.y + normal.y * Math.cos(angle) * point.r,
        Math.sin(angle) * point.r * 0.85,
      )
    }
  })
  for (let ring = 0; ring < points.length - 1; ring++) {
    for (let side = 0; side < sides; side++) {
      const a = ring * sides + side, b = ring * sides + (side + 1) % sides
      const c = a + sides, d = b + sides
      indices.push(a, c, b, b, c, d)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function Embryo({ curl, limbBuds, eye, tail }: Extract<StageForm, { kind: 'embryo' }>) {
  const arc = 0.5
  const end = 0.7 + 0.3 * tail
  const along = (t: number) => {
    const angle = Math.PI * 0.62 - t * Math.PI * 1.55 * curl
    return { x: Math.cos(angle) * arc, y: Math.sin(angle) * arc, angle }
  }
  const radiusAt = (t: number) => 0.25 * Math.cos(Math.min(1, t / end) * Math.PI / 2) ** 0.7 + 0.012
  const geometry = useMemo(() => arcTube(Array.from({ length: 64 }, (_, index) => {
    const t = (index / 63) * end
    return { ...along(t), r: radiusAt(t) }
  })), [curl, end])
  const bud = (t: number, length: number) => {
    const { x, y, angle } = along(t)
    const r = radiusAt(t)
    return <Blob at={[x + Math.cos(angle) * r * 0.15, y + Math.sin(angle) * r * 0.15, r * 0.72]}
      size={[0.055 + 0.035 * limbBuds, length, 0.05]} />
  }
  const start = along(0)
  // The head bends toward the middle of the curve, over the chest.
  const head: Point = [start.x * 0.55, start.y * 0.72, 0]
  return <>
    <mesh geometry={geometry}><meshStandardMaterial color={skin} roughness={0.6} /></mesh>
    <Blob at={head} size={[0.33, 0.3, 0.27]} />
    {eye > 0 && <Blob at={[head[0] - 0.1, head[1] - 0.02, 0.24]} size={[0.045 * eye, 0.045 * eye, 0.02]} color={crease} />}
    {limbBuds > 0 && bud(0.33, 0.05 + 0.1 * limbBuds)}
    {limbBuds > 0.25 && bud(0.6, 0.045 + 0.085 * limbBuds)}
  </>
}

function Fetus({ head, limbs, fullness, detail }: Extract<StageForm, { kind: 'fetus' }>) {
  const f = fullness
  const tilt = 0.35
  const top: Point = [-Math.sin(tilt) * 0.5, Math.cos(tilt) * 0.5, 0]
  const h: Point = [top[0] - head * 0.6, top[1] + head * 0.72, 0]
  const side = (z: number) => [z, -z] as const
  const limbSet = (fn: (sign: 1 | -1) => ReactNode) => <>{fn(1)}{fn(-1)}</>

  return <>
    {/* Torso and head */}
    <group rotation={[0, 0, tilt]}><Blob at={[0, 0, 0]} size={[0.29 * f, 0.5, 0.31 * f]} /></group>
    <Segment from={[top[0] * 0.7, top[1] * 0.85, 0]} to={[h[0] + head * 0.25, h[1] - head * 0.5, 0]} radius={0.15 * f} />
    <Blob at={h} size={[head * 1.06, head, head * 0.92]} />

    {/* Face, appearing gradually */}
    {detail > 0 && <>
      <Blob at={[h[0] - head * 0.97, h[1] - head * 0.12, 0]} size={[head * 0.13 * detail, head * 0.1 * detail, head * 0.1 * detail]} />
      {side(head * 0.38).map((z) => <Blob key={`eye-${z}`} at={[h[0] - head * 0.82, h[1] + head * 0.08, z]}
        size={[head * 0.05, head * 0.025 * detail + 0.004, head * 0.14]} color={crease} />)}
      {side(head * 0.9).map((z) => <Blob key={`ear-${z}`} at={[h[0] + head * 0.08, h[1] - head * 0.08, z]}
        size={[head * 0.13 * detail, head * 0.2 * detail, head * 0.06]} color={warm} />)}
    </>}

    {/* Arms fold up toward the face */}
    {limbSet((sign) => {
      const shoulder: Point = [-0.13, 0.32, sign * 0.27 * f]
      const elbow: Point = [shoulder[0] - 0.12 * limbs, shoulder[1] - 0.3 * limbs, sign * 0.33 * f]
      const hand: Point = [h[0] - head * 0.55, h[1] - head * 0.95, sign * 0.13]
      return <group key={`arm-${sign}`}>
        <Segment from={shoulder} to={elbow} radius={0.075 * f} />
        <Segment from={elbow} to={hand} radius={0.066 * f} />
        <Blob at={hand} size={[0.07 * f, 0.085 * f, 0.055 * f]} />
      </group>
    })}

    {/* Legs fold up toward the chest */}
    {limbSet((sign) => {
      const hip: Point = [0.06, -0.36, sign * 0.17 * f]
      const knee: Point = [hip[0] - 0.46 * limbs, hip[1] + 0.2 * limbs, sign * 0.26 * f]
      const ankle: Point = [knee[0] + 0.16 * limbs, knee[1] - 0.42 * limbs, sign * 0.12 * f]
      return <group key={`leg-${sign}`}>
        <Segment from={hip} to={knee} radius={0.115 * f} />
        <Segment from={knee} to={ankle} radius={0.085 * f} />
        <Blob at={[ankle[0] - 0.07, ankle[1] - 0.02, ankle[2]]} size={[0.11 * f, 0.055 * f, 0.065 * f]} />
      </group>
    })}
  </>
}

/** Renders a stylized stage illustration, scaled to fill the viewer. */
export function ProceduralFigure({ stage, motion }: { stage: StageForm; motion: boolean }) {
  // Face right, like the week 20 sculpture.
  const facing = stage.kind === 'fetus' ? Math.PI - 0.11 : -0.11
  const outer = useRef<Group>(null)
  const inner = useRef<Group>(null)

  useLayoutEffect(() => {
    if (!outer.current || !inner.current) return
    inner.current.position.set(0, 0, 0)
    outer.current.scale.setScalar(1)
    const bounds = new Box3().setFromObject(inner.current)
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    inner.current.position.copy(center).multiplyScalar(-1)
    outer.current.scale.setScalar(1.75 / Math.max(size.x, size.y, size.z))
  }, [stage])

  useFrame(({ clock, invalidate }) => {
    if (!motion || !outer.current) return
    const time = clock.getElapsedTime()
    outer.current.rotation.y = facing + Math.sin(time * 0.65) * 0.10
    outer.current.position.y = 0.08 + Math.sin(time * 0.8) * 0.025
    invalidate()
  })

  return <group ref={outer} position={[0, 0.08, 0]} rotation={[0.02, facing, -0.04]}>
    <group ref={inner}>
      {stage.kind === 'cells' && <Cells {...stage} />}
      {stage.kind === 'embryo' && <Embryo {...stage} />}
      {stage.kind === 'fetus' && <Fetus {...stage} />}
    </group>
  </group>
}
