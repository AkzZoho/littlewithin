// The user's own plans: checklist ticks, appointment details, birth preferences and
// hospital-bag packing. Each kind is saved separately, on this device or, when signed
// in, as one row of the Catalyst PregnancyPlans table.

export const planKinds = ['checklist', 'appointments', 'birthPlan', 'hospitalBag'] as const
export type PlanKind = (typeof planKinds)[number]

export type CustomTask = { id: string; title: string; week: number }
export type ChecklistPlan = { done: string[]; custom: CustomTask[] }

export type AppointmentEntry = { date: string; place: string; notes: string }
export type CustomAppointment = AppointmentEntry & { id: string; title: string }
export type AppointmentsPlan = { entries: Record<string, AppointmentEntry>; custom: CustomAppointment[] }

export type BirthPlan = Record<string, string | string[]>

export type CustomBagItem = { id: string; group: string; title: string }
export type HospitalBagPlan = { packed: string[]; custom: CustomBagItem[] }

export type Plans = {
  checklist: ChecklistPlan
  appointments: AppointmentsPlan
  birthPlan: BirthPlan
  hospitalBag: HospitalBagPlan
}

export const emptyPlans = (): Plans => ({
  checklist: { done: [], custom: [] },
  appointments: { entries: {}, custom: [] },
  birthPlan: {},
  hospitalBag: { packed: [], custom: [] },
})

/** Catalyst text columns hold 10,000 characters; plans are kept well inside that. */
export const planDataLimit = 10_000
export const limits = { title: 80, place: 80, notes: 300, answer: 600, customItems: 40 }

const text = (value: unknown, max: number) => typeof value === 'string' ? value.slice(0, max) : ''
const ids = (value: unknown) => Array.isArray(value)
  ? [...new Set(value.filter((id): id is string => typeof id === 'string' && /^[\w-]{1,40}$/.test(id)))].slice(0, 200)
  : []
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
const list = (value: unknown) => (Array.isArray(value) ? value : []).slice(0, limits.customItems).map(record)
const validId = (value: unknown) => typeof value === 'string' && /^[\w-]{1,40}$/.test(value)
const dateText = (value: unknown) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''

function entry(value: unknown): AppointmentEntry {
  const fields = record(value)
  return { date: dateText(fields.date), place: text(fields.place, limits.place), notes: text(fields.notes, limits.notes) }
}

/** Accepts stored or synced data of any shape and returns a well-formed plan. */
export function normalizePlan<K extends PlanKind>(kind: K, value: unknown): Plans[K] {
  const data = record(value)
  switch (kind) {
    case 'checklist':
      return {
        done: ids(data.done),
        custom: list(data.custom).filter((task) => validId(task.id) && text(task.title, limits.title).trim())
          .map((task) => ({ id: task.id as string, title: text(task.title, limits.title),
            week: Math.max(1, Math.min(42, Math.round(Number(task.week)) || 1)) })),
      } satisfies ChecklistPlan as Plans[K]
    case 'appointments':
      return {
        entries: Object.fromEntries(Object.entries(record(data.entries)).filter(([id]) => validId(id))
          .slice(0, 60).map(([id, value]) => [id, entry(value)])),
        custom: list(data.custom).filter((item) => validId(item.id) && text(item.title, limits.title).trim())
          .map((item) => ({ id: item.id as string, title: text(item.title, limits.title), ...entry(item) })),
      } satisfies AppointmentsPlan as Plans[K]
    case 'birthPlan':
      return Object.fromEntries(Object.entries(data).filter(([id]) => validId(id)).slice(0, 30)
        .map(([id, value]) => [id, Array.isArray(value) ? ids(value) : text(value, limits.answer)])) as Plans[K]
    case 'hospitalBag':
      return {
        packed: ids(data.packed),
        custom: list(data.custom).filter((item) => validId(item.id) && validId(item.group) && text(item.title, limits.title).trim())
          .map((item) => ({ id: item.id as string, group: item.group as string, title: text(item.title, limits.title) })),
      } satisfies HospitalBagPlan as Plans[K]
    default:
      throw new Error('Unknown plan kind.')
  }
}

export function serializePlan(kind: PlanKind, plan: Plans[PlanKind]) {
  const data = JSON.stringify(normalizePlan(kind, plan))
  if (data.length > planDataLimit) throw new Error('This plan is too long to save. Shorten some notes and try again.')
  return data
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
