import { normalizePlan, planKinds, serializePlan, type PlanKind, type Plans } from './plans.js'

type PlanRow = { CREATORID: string; ROWID: string; MODIFIEDTIME: string; PlanKind: string; PlanData: string }
type CatalystResponse = { status: number }
type PlanFields = { PlanKind: string; PlanData: string }

export interface CatalystPlanTable {
  getPagedRows(options: { max_rows: number; next_token?: string }): Promise<CatalystResponse & {
    content: PlanRow[]
    more_records?: boolean
    next_token?: string
  }>
  addRow(rows: PlanFields[]): Promise<CatalystResponse>
  updateRow(rows: (PlanFields & { ROWID: string })[]): Promise<CatalystResponse>
  rowId(id: string): { delete(): Promise<CatalystResponse> }
}

function requireSuccess(response: CatalystResponse) {
  if (response.status < 200 || response.status >= 300) {
    throw new Error(`Catalyst Data Store request failed (${response.status}).`)
  }
}

const isKind = (value: string): value is PlanKind => (planKinds as readonly string[]).includes(value)

/** Stores one row per plan kind for the signed-in App User in the PregnancyPlans table. */
export function createCloudPlans(table: CatalystPlanTable, userId: string) {
  async function accountRows(): Promise<PlanRow[]> {
    const rows: PlanRow[] = []
    const seenTokens = new Set<string>()
    let nextToken: string | undefined
    do {
      const page = await table.getPagedRows({ max_rows: 100, next_token: nextToken })
      requireSuccess(page)
      rows.push(...page.content.filter((row) => row.CREATORID === userId))
      nextToken = page.more_records ? page.next_token : undefined
      if (page.more_records && (!nextToken || seenTokens.has(nextToken))) {
        throw new Error('Catalyst returned incomplete pagination.')
      }
      if (nextToken) seenTokens.add(nextToken)
    } while (nextToken)
    return rows.sort((a, b) => b.MODIFIEDTIME.localeCompare(a.MODIFIEDTIME) || b.ROWID.localeCompare(a.ROWID))
  }

  return {
    async read(): Promise<Partial<Plans>> {
      const plans: Partial<Record<PlanKind, unknown>> = {}
      for (const row of await accountRows()) {
        if (!isKind(row.PlanKind) || row.PlanKind in plans) continue
        try {
          plans[row.PlanKind] = normalizePlan(row.PlanKind, JSON.parse(row.PlanData))
        } catch {
          // An unreadable row is skipped; the next save replaces it.
        }
      }
      return plans as Partial<Plans>
    },
    async save<K extends PlanKind>(kind: K, plan: Plans[K]): Promise<void> {
      const fields = { PlanKind: kind, PlanData: serializePlan(kind, plan) }
      const rows = (await accountRows()).filter((row) => row.PlanKind === kind)
      const result = rows.length
        ? await table.updateRow(rows.map(({ ROWID }) => ({ ROWID, ...fields })))
        : await table.addRow([fields])
      requireSuccess(result)
    },
  }
}
