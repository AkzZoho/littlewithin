export type DateMethod = 'lmp' | 'edd'
export type PregnancyPreference = { method: DateMethod; date: string }

const day = 86_400_000

export function parseDate(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const timestamp = Date.parse(value + 'T00:00:00Z')
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value
    ? timestamp
    : null
}

export function todayDate(now = new Date()): string {
  const part = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${part(now.getMonth() + 1)}-${part(now.getDate())}`
}

export function estimatePregnancy(preference: PregnancyPreference, today = todayDate()) {
  const entered = parseDate(preference.date)
  const current = parseDate(today)
  if (entered === null || current === null) return null
  const due = preference.method === 'lmp' ? entered + 280 * day : entered
  const daysUntilDue = (due - current) / day
  const elapsed = 280 - daysUntilDue
  if (elapsed < 0 || elapsed > 42 * 7 + 6) return null
  const weeks = Math.floor(elapsed / 7)
  return {
    weeks,
    days: elapsed % 7,
    daysUntilDue,
    dueDate: new Date(due).toISOString().slice(0, 10),
    trimester: trimesterFor(weeks),
  }
}

export function trimesterFor(week: number) {
  return week < 14 ? 1 : week < 28 ? 2 : 3
}

export function formatDate(value: string) {
  const date = parseDate(value)
  if (date === null) return value
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  }).format(date)
}
