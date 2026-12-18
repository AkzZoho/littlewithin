import { OrbitControls, useAnimations, useGLTF, useProgress } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState, type ComponentRef } from 'react'
import type { Group } from 'three'
import type { StageForm } from '../data/stages'
import { ProceduralFigure } from './ProceduralFigure'

export type CameraAction = 'reset' | 'in' | 'out' | 'left' | 'right' | 'up' | 'down'
type Command = { action: CameraAction; id: number }

function Model({ url, motion, primeModelCache, onReady }: {
  url: string
  motion: boolean
  primeModelCache: boolean
  onReady: (ready: boolean) => void
}) {
  const { scene, animations } = useGLTF(url)
  const group = useRef<Group>(null)
  const { actions, names } = useAnimations(animations, group)

  useEffect(() => {
    onReady(true)
    // On the first visit, the GLB can load before the worker begins controlling
    // the page. Let the worker cache that already-requested asset when it claims us.
    if (!primeModelCache || !('serviceWorker' in navigator)) return
    function cacheFirstModel() {
      if (navigator.serviceWorker.controller) void fetch(url).catch(() => {})
    }
    if (navigator.serviceWorker.controller) { cacheFirstModel(); return }
    navigator.serviceWorker.addEventListener('controllerchange', cacheFirstModel, { once: true })
    return () => navigator.serviceWorker.removeEventListener('controllerchange', cacheFirstModel)
  }, [onReady, primeModelCache, url])

  useEffect(() => {
    const clip = names[0] && actions[names[0]]
    if (!clip || !motion) return
    clip.reset().play()
    return () => { clip.stop() }
  }, [actions, motion, names])

  useFrame(({ clock }) => {
    if (motion && group.current && animations.length === 0) {
      const time = clock.getElapsedTime()
      group.current.rotation.y = -0.11 + Math.sin(time * 0.65) * 0.10
      group.current.position.y = Math.sin(time * 0.8) * 0.025
    }
  })

  return <group ref={group} rotation={[0.02, -0.11, -0.09]}><primitive object={scene} /></group>
}

function CameraControls({ command }: { command: Command | null }) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const handled = useRef(0)

  useEffect(() => {
    const instance = controls.current
    if (!command || !instance || command.id === handled.current) return
    handled.current = command.id
    const { action } = command
    if (action === 'reset') {
      instance.reset()
    } else if (action === 'in' || action === 'out') {
      const offset = instance.object.position.clone().sub(instance.target)
      const distance = offset.length()
      const next = Math.min(instance.maxDistance, Math.max(instance.minDistance, distance * (action === 'in' ? 0.85 : 1.17)))
      instance.object.position.copy(instance.target).add(offset.setLength(next))
    } else {
      // Rotate the camera offset around the target; OrbitControls clamps polar angles.
      const offset = instance.object.position.clone().sub(instance.target)
      const angle = 0.25
      if (action === 'left' || action === 'right') {
        const sign = action === 'left' ? -1 : 1
        const x = offset.x, z = offset.z
        offset.x = x * Math.cos(angle) + z * Math.sin(sign * angle)
        offset.z = z * Math.cos(angle) - x * Math.sin(sign * angle)
      } else {
        const radius = offset.length()
        const oldPolar = Math.acos(offset.y / radius)
        const next = Math.max(0.05, Math.min(Math.PI - 0.05, oldPolar + (action === 'up' ? -angle : angle)))
        offset.x *= Math.sin(next) / Math.sin(oldPolar)
        offset.z *= Math.sin(next) / Math.sin(oldPolar)
        offset.y = Math.cos(next) * radius
      }
      instance.object.position.copy(instance.target).add(offset)
    }
    instance.update()
  }, [command])

  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.08}
    target={[0, 0.08, 0]} minDistance={2.1} maxDistance={7.2} />
}

export default function ModelScene({ url, stage, command, motion }: {
  url?: string
  stage?: StageForm
  command: Command | null
  motion: boolean
}) {
  const [ready, setReady] = useState(!url)
  const [primeModelCache] = useState(() => import.meta.env.PROD && !navigator.serviceWorker?.controller)
  const { progress } = useProgress()

  return (
    <>
      <Canvas aria-label="Interactive 3D educational illustration" dpr={[1, 1.8]}
        camera={{ position: [0, 0.16, 4.65], fov: 35, near: 0.1, far: 30 }}
        gl={{ antialias: true, alpha: true }} frameloop="demand">
        <ambientLight intensity={0.55} color="#e9b3d2" />
        <hemisphereLight args={['#ffdfd2', '#512b61', 0.85]} />
        <directionalLight position={[-3, 4, 4]} color="#ffddcd" intensity={3.15} />
        <directionalLight position={[3, 1, -3]} color="#ff91b4" intensity={2.7} />
        <directionalLight position={[2, -2, 3]} color="#b5a0ee" intensity={0.75} />
        <Suspense fallback={null}>
          {url
            ? <Model url={url} motion={motion} primeModelCache={primeModelCache} onReady={setReady} />
            : stage && <ProceduralFigure stage={stage} motion={motion} />}
          {motion && <ContinuousRendering />}
        </Suspense>
        <CameraControls command={command} />
      </Canvas>
      {!ready && <span className="model-loading" role="status">Loading model… {Math.round(progress)}%</span>}
    </>
  )
}

function ContinuousRendering() {
  const invalidate = useThree((state) => state.invalidate)
  useFrame(() => invalidate())
  useEffect(() => { invalidate() }, [invalidate])
  return null
}
