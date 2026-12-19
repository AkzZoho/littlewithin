import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Box3, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, TubeGeometry, Vector3, type Group, type Mesh } from 'three'
import type { StageForm } from '../data/stages'
import type { Cord, Figure } from '../lib/figure'
import { loadFigure } from '../lib/figureClient'

/** Skin: soft sheen at grazing angles, a faint wet gloss, and warm light in the shadows. */
function SkinMaterial({ thinness, opacity = 1 }: { thinness: number; opacity?: number }) {
  return <meshPhysicalMaterial vertexColors transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1} roughness={0.48 - 0.08 * thinness}
    sheen={1} sheenRoughness={0.55} sheenColor={new Color('#ff6f5e')}
    clearcoat={0.12 + 0.2 * thinness} clearcoatRoughness={0.4}
    emissive={new Color('#6b1810')} emissiveIntensity={0.12 + 0.12 * thinness} />
}

function useCordGeometry(cord: Cord | undefined) {
  const geometry = useMemo(() => {
    if (!cord) return null
    const curve = new CatmullRomCurve3(cord.points.map((p) => new Vector3(...p)))
    const tubular = 160, radial = 18
    const tube = new TubeGeometry(curve, tubular, cord.radius, radial, false)
    // Spiral vessels and a fade where the cord leaves the scene.
    const colors = new Float32Array(tube.attributes.position.count * 4)
    const jelly = new Color('#dcc3cb'), vessel = new Color('#8d4a6a')
    for (let i = 0; i <= tubular; i++) {
      const t = i / tubular
      for (let j = 0; j <= radial; j++) {
        const angle = (j / radial) * Math.PI * 2
        const stripe = Math.max(0, Math.sin(angle * 3 + t * 40)) ** 3
        const c = jelly.clone().lerp(vessel, stripe * 0.55)
        const n = (i * (radial + 1) + j) * 4
        colors[n] = c.r; colors[n + 1] = c.g; colors[n + 2] = c.b
        colors[n + 3] = 1 - Math.max(0, (t - 0.55) / 0.45) ** 1.2
      }
    }
    tube.setAttribute('color', new BufferAttribute(colors, 4))
    return tube
  }, [cord])
  useEffect(() => () => geometry?.dispose(), [geometry])
  return geometry
}

/** Renders a sculpted stage illustration, scaled to fill the viewer. */
export function ProceduralFigure({ stage, motion }: { stage: StageForm; motion: boolean }) {
  // Keep showing the previous figure while the next one is built.
  const [figure, setFigure] = useState<Figure | null>(null)
  useEffect(() => {
    let current = true
    void loadFigure(stage).then((next) => { if (current) setFigure(next) })
    return () => { current = false }
  }, [stage])
  return figure && <SculptedFigure figure={figure} motion={motion} />
}

function SculptedFigure({ figure, motion }: { figure: Figure; motion: boolean }) {
  const facing = -0.11
  const outer = useRef<Group>(null)
  const inner = useRef<Group>(null)
  const bodyMesh = useRef<Mesh>(null)

  const body = useMemo(() => {
    if (figure.body.indices.length === 0) return null
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(figure.body.positions, 3))
    geometry.setAttribute('color', new BufferAttribute(figure.body.colors, 3))
    geometry.setIndex(new BufferAttribute(figure.body.indices, 1))
    geometry.computeVertexNormals()
    return geometry
  }, [figure])
  useEffect(() => () => body?.dispose(), [body])
  const cord = useCordGeometry(figure.cord)

  useLayoutEffect(() => {
    if (!outer.current || !inner.current) return
    // Frame the body itself; the cord may trail out of view.
    const target = bodyMesh.current ?? inner.current
    inner.current.position.set(0, 0, 0)
    outer.current.scale.setScalar(1)
    outer.current.updateMatrixWorld(true)
    const bounds = new Box3().setFromObject(target)
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    const worldScale = outer.current.getWorldScale(new Vector3()).x
    inner.current.position.copy(outer.current.worldToLocal(center)).multiplyScalar(-1)
    outer.current.scale.setScalar(1.8 / (Math.max(size.x, size.y, size.z) / worldScale))
  }, [figure])

  useFrame(({ clock, invalidate }) => {
    if (!motion || !outer.current) return
    const time = clock.getElapsedTime()
    outer.current.rotation.y = facing + Math.sin(time * 0.65) * 0.10
    outer.current.position.y = 0.08 + Math.sin(time * 0.8) * 0.025
    invalidate()
  })

  return <group ref={outer} position={[0, 0.08, 0]} rotation={[0.02, facing, -0.04]}>
    <group ref={inner}>
      {body && <mesh ref={bodyMesh} geometry={body}><SkinMaterial thinness={figure.thinness} opacity={figure.opacity} /></mesh>}
      {figure.cells.map(({ center, radius }, index) => <mesh key={index} position={center}>
        <sphereGeometry args={[radius, 40, 30]} />
        <meshPhysicalMaterial color="#e9a79e" roughness={0.35} sheen={1} sheenColor={new Color('#ffd6cc')}
          clearcoat={0.5} clearcoatRoughness={0.3} emissive={new Color('#5a1a14')} emissiveIntensity={0.25} />
      </mesh>)}
      {cord && <mesh geometry={cord}>
        <meshPhysicalMaterial vertexColors transparent depthWrite={false} roughness={0.3} clearcoat={0.6}
          clearcoatRoughness={0.25} sheen={0.6} sheenColor={new Color('#ffffff')} />
      </mesh>}
      {figure.shells.map(({ center, radius, color, opacity }, index) => <mesh key={`shell-${index}`} position={center}>
        <sphereGeometry args={[radius, 48, 36]} />
        <meshPhysicalMaterial color={color} transparent opacity={opacity} depthWrite={false} roughness={0.2}
          clearcoat={1} clearcoatRoughness={0.15} sheen={1} sheenColor={new Color('#ffffff')} />
      </mesh>)}
    </group>
  </group>
}
