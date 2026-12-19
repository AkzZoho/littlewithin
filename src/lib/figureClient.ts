import type { StageForm } from '../data/stages'
import type { Figure } from './figure'

const cache = new Map<string, Promise<Figure>>()
const pending = new Map<number, { stage: StageForm; resolve: (figure: Figure) => void }>()
let worker: Worker | null | undefined
let nextId = 0

const buildHere = (stage: StageForm) => import('./figure').then(({ buildFigure }) => buildFigure(stage))

function getWorker() {
  if (worker === undefined) {
    try {
      worker = new Worker(new URL('./figure.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (event: MessageEvent<{ id: number; figure: Figure }>) => {
        pending.get(event.data.id)?.resolve(event.data.figure)
        pending.delete(event.data.id)
      }
      // If the worker fails, build any waiting figures here instead.
      worker.onerror = () => {
        worker?.terminate()
        worker = null
        for (const { stage, resolve } of pending.values()) void buildHere(stage).then(resolve)
        pending.clear()
      }
    } catch {
      worker = null
    }
  }
  return worker
}

/** Returns the sculpted figure for a stage, building it in a worker the first time. */
export function loadFigure(stage: StageForm): Promise<Figure> {
  const key = JSON.stringify(stage)
  let figure = cache.get(key)
  if (!figure) {
    const target = getWorker()
    figure = target
      ? new Promise<Figure>((resolve) => {
        const id = nextId++
        pending.set(id, { stage, resolve })
        target.postMessage({ id, stage })
      })
      : buildHere(stage)
    cache.set(key, figure)
  }
  return figure
}
