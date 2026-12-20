import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { weekImage, weekViews } from '../src/data/weekImages'

describe('week illustrations', () => {
  it('has no illustration before week 3 or outside the timeline', () => {
    expect(weekImage(1, 'front')).toBeNull()
    expect(weekImage(2, 'side')).toBeNull()
    expect(weekImage(41, 'back')).toBeNull()
    expect(weekImage(9.5, 'quarter')).toBeNull()
  })

  it('ships all four views for every week from 3 to 40', () => {
    for (let week = 3; week <= 40; week++) {
      for (const { id } of weekViews) {
        const path = weekImage(week, id)
        expect(path).toBe(`/weeks/week-${String(week).padStart(2, '0')}-${id}.webp`)
        expect(existsSync(join(process.cwd(), 'public', path!))).toBe(true)
      }
    }
  })
})
