import { Box, CircleHelp, Maximize, Minus, Pause, Play, Plus, RotateCcw, ScanLine } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { weekImage, weekViews, type WeekView } from '../data/weekImages'

const defaultView: WeekView = 'quarter'
const minZoom = 1
const maxZoom = 2.4
// Horizontal drag distance that turns the figure to the next view.
const turnStep = 60

function Fallback({ children }: { children: ReactNode }) {
  return <div className="viewer-empty"><span><Box size={33} strokeWidth={1.25} /></span>{children}</div>
}

export function Viewer({ week, onSample }: { week: number; onSample: () => void }) {
  const viewport = useRef<HTMLElement>(null)
  const drag = useRef<{ x: number; pointer: number } | null>(null)
  const [view, setView] = useState<WeekView>(defaultView)
  const [zoom, setZoom] = useState(1)
  const [motion, setMotion] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [help, setHelp] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const available = weekImage(week, view) !== null
  const viewIndex = weekViews.findIndex(({ id }) => id === view)
  const viewLabel = weekViews[viewIndex].label

  useEffect(() => {
    // On the first visit, the images can load before the worker begins controlling
    // the page. Request them again once it claims us so it can cache them.
    if (!import.meta.env.PROD || !('serviceWorker' in navigator) || navigator.serviceWorker.controller) return
    function cacheWeek() {
      for (const { id } of weekViews) {
        const path = weekImage(week, id)
        if (path) void fetch(path).catch(() => {})
      }
    }
    navigator.serviceWorker.addEventListener('controllerchange', cacheWeek, { once: true })
    return () => navigator.serviceWorker.removeEventListener('controllerchange', cacheWeek)
  }, [week])

  useEffect(() => {
    if (!expanded) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setExpanded(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [expanded])

  function turn(step: number) {
    setView(weekViews[(viewIndex + step + weekViews.length) % weekViews.length].id)
  }

  function zoomBy(factor: number) {
    setZoom((current) => Math.min(maxZoom, Math.max(minZoom, Math.round(current * factor * 100) / 100)))
  }

  function reset() {
    setView(defaultView)
    setZoom(1)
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
    <section id="viewer" className={`viewer ${expanded ? 'viewer-expanded' : ''}`}
      aria-label={`Week ${week} viewer`} ref={viewport}>
      <div className="viewer-atmosphere" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="viewer-stage" tabIndex={available ? 0 : undefined}
        aria-label={available ? 'Week illustration. Use the left and right arrow keys to turn, plus or minus to zoom, and zero to reset.' : undefined}
        onKeyDown={(event) => {
          if (!available || event.target !== event.currentTarget) return
          const actions: Partial<Record<string, () => void>> = {
            ArrowLeft: () => turn(-1), ArrowRight: () => turn(1),
            '+': () => zoomBy(1.2), '=': () => zoomBy(1.2), '-': () => zoomBy(1 / 1.2), '0': reset,
          }
          const action = actions[event.key]
          if (action) { event.preventDefault(); action() }
        }}
        onPointerDown={(event) => {
          if (!available || event.button !== 0) return
          drag.current = { x: event.clientX, pointer: event.pointerId }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          const start = drag.current
          if (!start || start.pointer !== event.pointerId) return
          const distance = event.clientX - start.x
          if (Math.abs(distance) < turnStep) return
          // Dragging right turns the figure toward its left side, like a turntable.
          turn(distance > 0 ? -1 : 1)
          drag.current = { ...start, x: event.clientX }
        }}
        onPointerUp={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}>
        {available ? (
          <div className={`viewer-figure ${motion ? 'viewer-float' : ''}`} style={{ transform: `scale(${zoom})` }}>
            {weekViews.map(({ id, label }) => (
              <img key={`${week}-${id}`} src={weekImage(week, id)!} alt={id === view ? `Week ${week}, ${label === '¾' ? 'three-quarter' : label.toLowerCase()} view` : ''}
                aria-hidden={id === view ? undefined : true} className={id === view ? 'is-active' : undefined}
                draggable={false} decoding="async" />
            ))}
          </div>
        ) : <Fallback>
          <strong>The earliest weeks</strong>
          <p>Gestational dating begins before conception, so there is no embryo to show here.</p>
          <button type="button" className="viewer-link" onClick={onSample}>Explore the week 20 illustration</button>
        </Fallback>}
      </div>
      <div className="viewer-top">
        <div className="viewer-views" role="group" aria-label="Viewing angle">
          {weekViews.map(({ id, label }) => (
            <button key={id} type="button" className="viewer-button" aria-pressed={id === view} disabled={!available}
              aria-label={label === '¾' ? 'Three-quarter view' : `${label} view`} onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
        <button type="button" className="viewer-button" aria-label="Viewer controls help" aria-expanded={help}
          onClick={() => setHelp(!help)}><CircleHelp size={18} /></button>
      </div>
      {help && <div className="viewer-help"><strong>Explore the illustration</strong><p>Drag sideways or use the angle buttons to turn the baby. Use + and − to zoom. With the illustration focused, use the left and right arrows to turn, + or − to zoom, and 0 to reset.</p></div>}
      <div className="viewer-side" aria-label="View controls">
        <button type="button" className="viewer-button" aria-label="Zoom in" disabled={!available || zoom >= maxZoom} onClick={() => zoomBy(1.2)}><Plus size={19} /></button>
        <button type="button" className="viewer-button" aria-label="Zoom out" disabled={!available || zoom <= minZoom} onClick={() => zoomBy(1 / 1.2)}><Minus size={19} /></button>
        <button type="button" className="viewer-button" aria-label="Reset view" disabled={!available} onClick={reset}><RotateCcw size={17} /></button>
        <button type="button" className="viewer-button" aria-label="Toggle fullscreen" onClick={() => void fullscreen()}><Maximize size={17} /></button>
      </div>
      <div className="viewer-bottom">
        <div className="viewer-caption"><ScanLine size={16} /><span>{available ? `Week ${week} · ${viewLabel === '¾' ? 'three-quarter' : viewLabel.toLowerCase()} view · illustrative` : `Week ${week}`}</span></div>
        <div className="viewer-toggles">
          <button type="button" className="viewer-button" aria-label="Motion" aria-pressed={motion}
            disabled={!available} onClick={() => setMotion(!motion)}>
            {motion ? <Pause size={15} /> : <Play size={15} />}<span>Motion</span>
          </button>
        </div>
      </div>
    </section>
  )
}
