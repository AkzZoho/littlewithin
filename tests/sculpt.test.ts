import { describe, expect, it } from 'vitest'
import { buildFigure } from '../src/lib/figure'
import { meshSculpt, Sculpt, sphere } from '../src/lib/sculpt'
import { stageFor } from '../src/data/stages'

describe('sculpted figures', () => {
  it('meshes a sphere onto its surface', () => {
    const mesh = meshSculpt(new Sculpt().add(sphere([0, 0, 0], 0.5), 0, [1, 0, 0]), [-0.6, -0.6, -0.6], [0.6, 0.6, 0.6], 0.04, 0.02)
    expect(mesh.indices.length).toBeGreaterThan(0)
    for (let n = 0; n < mesh.positions.length; n += 3) {
      expect(Math.abs(Math.hypot(mesh.positions[n], mesh.positions[n + 1], mesh.positions[n + 2]) - 0.5)).toBeLessThan(0.02)
    }
    expect(Array.from(mesh.colors.slice(0, 3))).toEqual([1, 0, 0])
  })

  it.each([3, 4, 6, 9, 24, 40])('builds a figure for week %i', (week) => {
    const figure = buildFigure(stageFor(week)!)
    expect(figure.body.indices.length + figure.cells.length).toBeGreaterThan(0)
    for (let n = 0; n < figure.body.indices.length; n++) {
      expect(figure.body.indices[n]).toBeLessThan(figure.body.positions.length / 3)
    }
    if (stageFor(week)!.kind === 'fetus') expect(figure.cord?.points.length).toBeGreaterThan(2)
  })
})
