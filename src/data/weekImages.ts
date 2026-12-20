// Week illustrations for the viewer. Each week has four views cut from the
// licensed fetal development reference sheets; provenance and review status
// are recorded in docs/ASSET_STRATEGY.md.

export const firstIllustratedWeek = 3
export const lastIllustratedWeek = 40

/** Views in turning order, so stepping through them walks around the figure. */
export const weekViews = [
  { id: 'front', label: 'Front' },
  { id: 'quarter', label: '¾' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
] as const

export type WeekView = (typeof weekViews)[number]['id']

/** Returns the illustration path for a gestational week and view, or null when there is none. */
export function weekImage(week: number, view: WeekView): string | null {
  if (!Number.isInteger(week) || week < firstIllustratedWeek || week > lastIllustratedWeek) return null
  return `/weeks/week-${String(week).padStart(2, '0')}-${view}.webp`
}
