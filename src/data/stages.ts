// Parameters for LittleWithin's original procedural stage illustrations.
// These are stylized, non-anatomical forms. They are not reviewed against
// clinical references and must always be labeled as illustrative.
// See docs/ASSET_STRATEGY.md before changing a stage.

export type StageForm =
  | { kind: 'cells'; week: number; cells: number; hollow: boolean }
  | { kind: 'embryo'; week: number; curl: number; limbBuds: number; eye: number; tail: number }
  | {
    kind: 'fetus'
    week: number
    /** Head radius relative to the torso length. Shrinks as the body catches up. */
    head: number
    /** Limb length relative to the torso length. */
    limbs: number
    /** Body fullness, which rises through the third trimester. */
    fullness: number
    /** Amount of facial and finger detail to show. */
    detail: number
  }

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
const mix = (from: number, to: number, amount: number) => from + (to - from) * clamp(amount)

/** Returns the procedural form for a gestational week, or null when there is nothing to model. */
export function stageFor(week: number): StageForm | null {
  if (!Number.isInteger(week) || week < 3 || week > 40) return null
  if (week === 3) return { kind: 'cells', week, cells: 12, hollow: false }
  if (week === 4) return { kind: 'cells', week, cells: 26, hollow: true }
  if (week <= 8) {
    const progress = (week - 5) / 3
    return {
      kind: 'embryo',
      week,
      curl: mix(0.95, 0.75, progress),
      limbBuds: clamp((week - 5.5) / 2.5),
      eye: clamp((week - 5.5) / 2),
      tail: mix(1, 0.15, progress),
    }
  }
  const progress = (week - 9) / 31
  return {
    kind: 'fetus',
    week,
    head: mix(0.5, 0.28, Math.sqrt(progress)),
    limbs: mix(0.55, 1, Math.sqrt(progress)),
    fullness: week < 26 ? mix(0.72, 0.86, (week - 9) / 17) : mix(0.86, 1.12, (week - 26) / 14),
    detail: clamp((week - 9) / 12),
  }
}
