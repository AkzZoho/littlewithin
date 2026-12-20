import { Box, CircleHelp, Earth, Maximize, Minus, Plus, RotateCcw, ScanLine, Sparkles } from 'lucide-react'
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import type { CameraAction } from './ModelScene'
import { stageFor } from '../data/stages'

const ModelScene = lazy(() => import('./ModelScene'))
// Authored GLB models by week. Weeks without one use the sculpted stage figure.
const modelCatalog: Partial<Record<number, string>> = {}

class ModelBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function hasWebGL() {
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

function Fallback({ children }: { children: ReactNode }) {
  return <div className="viewer-empty"><span><Box size={33} strokeWidth={1.25} /></span>{children}</div>
}

export function Viewer({ week, onSample }: { week: number; onSample: () => void }) {
  const viewport = useRef<HTMLElement>(null)
  const [webGL] = useState(hasWebGL)
  const [womb, setWomb] = useState(true)
  const [motion, setMotion] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [help, setHelp] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [command, setCommand] = useState<{ action: CameraAction; id: number } | null>(null)
  const asset = modelCatalog[week]
  const stage = asset ? undefined : stageFor(week) ?? undefined
  const scene = asset ?? (stage && `stage-${week}`)
  const available = webGL && !!scene

  useEffect(() => {
    if (!expanded) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setExpanded(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [expanded])

  function send(action: CameraAction) {
    setCommand((previous) => ({ action, id: (previous?.id ?? 0) + 1 }))
  }

  async function fullscreen() {
    if (expanded) { setExpanded(false); return }
    if (document.fullscreenElement) { await document.exitFullscreen(); return }
    try {
      if (!viewport.current?.requestFullscreen) { setExpanded(true); return }
      await viewport.current.requestFullscreen()
    } catch {
      setExpanded(true)
    }
  }

  return (
    <section id="viewer" className={`viewer ${womb ? 'womb' : ''} ${expanded ? 'viewer-expanded' : ''}`}
      aria-label={`3D viewer, week ${week}`} ref={viewport}>
      <div className="viewer-atmosphere" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="viewer-top">
        <span className="viewer-badge"><Box size={15} /> INTERACTIVE 3D</span>
        <button type="button" className="viewer-button" aria-label="Viewer controls help" aria-expanded={help}
          onClick={() => setHelp(!help)}><CircleHelp size={18} /></button>
      </div>
      <div className="viewer-stage" tabIndex={available ? 0 : undefined} onKeyDown={(event) => {
        const actions: Partial<Record<string, CameraAction>> = {
          ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
          '+': 'in', '=': 'in', '-': 'out', '0': 'reset',
        }
        const action = actions[event.key]
        if (available && action && event.target === event.currentTarget) {
          event.preventDefault()
          send(action)
        }
      }} aria-label={available ? '3D viewport. Use arrow keys to rotate, plus or minus to zoom, and zero to reset.' : undefined}>
        {available ? (
          <ModelBoundary key={scene} fallback={<Fallback><strong>Illustration unavailable</strong><p>The model could not load. Weekly milestones are still available below.</p></Fallback>}>
            <Suspense fallback={<Fallback><p role="status">Starting the 3D viewer…</p></Fallback>}>
              <ModelScene key={scene} url={asset} stage={stage} command={command} motion={motion} />
            </Suspense>
          </ModelBoundary>
        ) : <Fallback>
          <strong>{!webGL ? '3D is unavailable on this device' : week < 3 ? 'The earliest weeks' : 'Illustration coming in a future update'}</strong>
          <p>{!webGL ? 'You can still explore each week below.' : week < 3
            ? 'Gestational dating begins before conception, so there is no embryo to model here.'
            : `A stage-specific model is unavailable for week ${week}.`}</p>
          {webGL && <button type="button" className="viewer-link" onClick={onSample}>Explore the week 20 illustration</button>}
        </Fallback>}
      </div>
      {help && <div className="viewer-help"><strong>Explore the illustration</strong><p>Drag to rotate. Scroll or pinch to zoom. Right-drag or use two fingers to pan. With the viewport focused, use arrows to rotate, + or − to zoom, and 0 to reset.</p></div>}
      <div className="viewer-side" aria-label="Camera controls">
        <button type="button" className="viewer-button" aria-label="Zoom in" disabled={!available} onClick={() => send('in')}><Plus size={19} /></button>
        <button type="button" className="viewer-button" aria-label="Zoom out" disabled={!available} onClick={() => send('out')}><Minus size={19} /></button>
        <button type="button" className="viewer-button" aria-label="Reset camera" disabled={!available} onClick={() => send('reset')}><RotateCcw size={17} /></button>
        <button type="button" className="viewer-button" aria-label="Toggle fullscreen" onClick={() => void fullscreen()}><Maximize size={17} /></button>
      </div>
      <div className="viewer-bottom">
        <div className="viewer-caption"><ScanLine size={16} /><span>{scene ? `Week ${week} · illustrative model` : `Week ${week}`}</span></div>
        <div className="viewer-toggles">
          <button type="button" className="viewer-button" aria-label="Toggle idle motion" aria-pressed={motion}
            disabled={!available} onClick={() => setMotion(!motion)}><Sparkles size={16} /></button>
          <button type="button" className="viewer-button" aria-label="Toggle womb environment" aria-pressed={womb}
            onClick={() => setWomb(!womb)}><Earth size={16} /><span>Womb view</span></button>
        </div>
      </div>
    </section>
  )
}
