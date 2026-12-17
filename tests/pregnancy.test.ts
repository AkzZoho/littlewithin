import { describe, expect, it } from 'vitest'
import { estimatePregnancy, parseDate, trimesterFor } from '../src/lib/pregnancy'
import { weeks } from '../src/data/weeks'

describe('pregnancy estimates', () => {
  it('calculates the same gestational age and due date using either date', () => {
    const lmp = estimatePregnancy({ method: 'lmp', date: '2026-01-10' }, '2026-06-02')
    const edd = estimatePregnancy({ method: 'edd', date: '2026-10-17' }, '2026-06-02')
    expect(lmp).toEqual({ weeks: 20, days: 3, dueDate: '2026-10-17', daysUntilDue: 137, trimester: 2 })
    expect(edd).toEqual(lmp)
  })

  it('uses calendar days across daylight saving changes and accepts valid leap dates', () => {
    expect(parseDate('2024-02-29')).not.toBeNull()
    expect(parseDate('2026-02-29')).toBeNull()
    expect(estimatePregnancy({ method: 'lmp', date: '2026-03-07' }, '2026-03-09')?.days).toBe(2)
  })

  it('accepts dates shortly past the due date and rejects out-of-range dates', () => {
    expect(estimatePregnancy({ method: 'edd', date: '2026-10-17' }, '2026-10-19')?.daysUntilDue).toBe(-2)
    expect(estimatePregnancy({ method: 'lmp', date: '2026-01-11' }, '2026-01-10')).toBeNull()
    expect(estimatePregnancy({ method: 'edd', date: '2027-10-17' }, '2026-10-19')).toBeNull()
  })

  it('sets trimester boundaries at 14 and 28 weeks', () => {
    expect([13, 14, 27, 28].map(trimesterFor)).toEqual([1, 2, 2, 3])
  })
})

it('includes every week and only advertises available stage models', () => {
  expect(weeks.map(({ week }) => week)).toEqual(Array.from({ length: 40 }, (_, i) => i + 1))
  expect(weeks.filter(({ hasModel }) => hasModel).map(({ week }) => week)).toEqual([20])
  expect(weeks.slice(0, 2).every(({ size }) => !size)).toBe(true)
})
