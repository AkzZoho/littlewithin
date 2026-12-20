// Builds sculpted figures off the main thread.
import type { StageForm } from '../data/stages'
import { buildFigure } from './figure'

self.onmessage = (event: MessageEvent<{ id: number; stage: StageForm }>) => {
  const { id, stage } = event.data
  const figure = buildFigure(stage)
  const { positions, colors, indices } = figure.body
  ;(self as unknown as Worker).postMessage({ id, figure }, [positions.buffer, colors.buffer, indices.buffer])
}
