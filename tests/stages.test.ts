import { describe, expect, it } from 'vitest'
import { stageFor } from '../src/data/stages'

describe('procedural stage illustrations', () => {
  it('has nothing to model before week 3 or outside the timeline', () => {
    expect(stageFor(1)).toBeNull()
    expect(stageFor(2)).toBeNull()
    expect(stageFor(41)).toBeNull()
    expect(stageFor(7.5)).toBeNull()
  })

  it('moves from cells to an embryo to a fetus', () => {
    expect(stageFor(3)?.kind).toBe('cells')
    expect(stageFor(4)?.kind).toBe('cells')
    expect(stageFor(5)?.kind).toBe('embryo')
    expect(stageFor(8)?.kind).toBe('embryo')
    expect(stageFor(9)?.kind).toBe('fetus')
    expect(stageFor(40)?.kind).toBe('fetus')
  })

  it('changes proportions steadily through the fetal weeks', () => {
    const fetal = Array.from({ length: 32 }, (_, index) => stageFor(index + 9))
      .map((stage) => stage?.kind === 'fetus' ? stage : null)
    expect(fetal.every(Boolean)).toBe(true)
    for (let index = 1; index < fetal.length; index++) {
      const [previous, current] = [fetal[index - 1]!, fetal[index]!]
      expect(current.head).toBeLessThan(previous.head)
      expect(current.limbs).toBeGreaterThan(previous.limbs)
      expect(current.fullness).toBeGreaterThanOrEqual(previous.fullness)
    }
  })

  it('grows limb buds through the embryonic weeks', () => {
    const buds = [5, 6, 7, 8].map((week) => {
      const stage = stageFor(week)
      return stage?.kind === 'embryo' ? stage.limbBuds : -1
    })
    expect(buds).toEqual([...buds].sort((a, b) => a - b))
    expect(buds[0]).toBe(0)
    expect(buds[3]).toBeGreaterThan(0.9)
  })
})
