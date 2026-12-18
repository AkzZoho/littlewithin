import { parseDate, type PregnancyPreference } from './pregnancy.js'

type CatalystRow = {
  CREATORID: string
  ROWID: string
  MODIFIEDTIME: string
  DateMethod: string
  SourceDate: string
}

type CatalystResponse = { status: number }

type DateFields = { DateMethod: string; SourceDate: string }

export interface CatalystTable {
  getPagedRows(options: { max_rows: number; next_token?: string }): Promise<CatalystResponse & {
    content: CatalystRow[]
    more_records?: boolean
    next_token?: string
  }>
  /** Catalyst expects a list of rows; a single object is rejected as unreadable input (400). */
  addRow(rows: DateFields[]): Promise<CatalystResponse>
  updateRow(rows: (DateFields & { ROWID: string })[]): Promise<CatalystResponse>
  rowId(id: string): { delete(): Promise<CatalystResponse> }
}

function requireSuccess(response: CatalystResponse) {
  if (response.status < 200 || response.status >= 300) {
    throw new Error(`Catalyst Data Store request failed (${response.status}).`)
  }
}

export function createCloudPreferences(table: CatalystTable, userId: string) {
  async function accountRows(): Promise<CatalystRow[]> {
    const rows: CatalystRow[] = []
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
    async read(): Promise<PregnancyPreference | null> {
      for (const { DateMethod, SourceDate } of await accountRows()) {
        if ((DateMethod === 'lmp' || DateMethod === 'edd') && parseDate(SourceDate) !== null) {
          return { method: DateMethod, date: SourceDate }
        }
      }
      return null
    },
    async save(preference: PregnancyPreference | null): Promise<void> {
      const rows = await accountRows()
      if (!preference) {
        for (const row of rows) requireSuccess(await table.rowId(row.ROWID).delete())
        return
      }

      const fields = { DateMethod: preference.method, SourceDate: preference.date }
      const result = rows.length
        ? await table.updateRow(rows.map(({ ROWID }) => ({ ROWID, ...fields })))
        : await table.addRow([fields])
      requireSuccess(result)
    },
  }
}
