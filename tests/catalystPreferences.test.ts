import assert from 'node:assert/strict'
import { test } from 'vitest'
import { createCloudPreferences, type CatalystTable } from '../src/lib/catalystPreferences.js'

const own = { ROWID: '187026000000123456', CREATORID: '11', DateMethod: 'lmp',
  SourceDate: '2026-09-01', MODIFIEDTIME: '2026-12-14 00:00:00:000' }
const another = { ...own, ROWID: '187026000000123457', CREATORID: '12' }

function fixture(pages: Awaited<ReturnType<CatalystTable['getPagedRows']>>[]) {
  const actions: unknown[][] = []
  const table: CatalystTable = {
    async getPagedRows(options) {
      actions.push(['list', options])
      return pages.shift() ?? { status: 200, content: [] }
    },
    async addRow(rows) {
      // The live Data Store rejects anything but a list of rows.
      if (!Array.isArray(rows)) return { status: 400 }
      actions.push(['insert', rows])
      return { status: 200 }
    },
    async updateRow(rows) { actions.push(['update', rows]); return { status: 200 } },
    rowId(rowId) { return { async delete() { actions.push(['delete', rowId]); return { status: 200 } } } },
  }
  return { store: createCloudPreferences(table, '11'), actions }
}

test('reads the latest valid date belonging to the signed-in account', async () => {
  const newer = { ...own, ROWID: '187026000000123459', SourceDate: '2026-09-03',
    MODIFIEDTIME: '2026-12-15 00:00:00:000' }
  const { store, actions } = fixture([
    { status: 200, content: [own, another], more_records: true, next_token: 'second' },
    { status: 200, content: [newer] },
  ])
  assert.deepEqual(await store.read(), { method: 'lmp', date: '2026-09-03' })
  assert.deepEqual(actions[1], ['list', { max_rows: 100, next_token: 'second' }])
})

test('never updates a row owned by another account', async () => {
  const { store, actions } = fixture([{ status: 200, content: [another] }])
  await store.save({ method: 'edd', date: '2027-06-01' })
  assert.deepEqual(actions.at(-1), ['insert', [{ DateMethod: 'edd', SourceDate: '2027-06-01' }]])
})

test('updates the current account row with the ID intact', async () => {
  const { store, actions } = fixture([{ status: 200, content: [own, another] }])
  await store.save({ method: 'edd', date: '2027-06-01' })
  assert.deepEqual(actions.at(-1), ['update', [{ ROWID: own.ROWID, DateMethod: 'edd', SourceDate: '2027-06-01' }]])
})

test('removes all account rows so earlier values cannot reappear', async () => {
  const duplicate = { ...own, ROWID: '187026000000123460' }
  const { store, actions } = fixture([{ status: 200, content: [own, another, duplicate] }])
  await store.save(null)
  assert.deepEqual(actions.slice(1), [['delete', duplicate.ROWID], ['delete', own.ROWID]])
})

test('does not write when Catalyst sends an incomplete pagination result', async () => {
  const { store, actions } = fixture([{ status: 200, content: [own], more_records: true }])
  await assert.rejects(store.save(null), /pagination/)
  assert.equal(actions.length, 1)
})

test('treats a resolved SDK permission error as a failed save', async () => {
  const table: CatalystTable = {
    async getPagedRows() { return { status: 200, content: [] } },
    async addRow() { return { status: 401 } },
    async updateRow() { return { status: 401 } },
    rowId() { return { async delete() { return { status: 401 } } } },
  }
  await assert.rejects(createCloudPreferences(table, '11').save({ method: 'edd', date: '2027-06-01' }),
    /401/)
})
