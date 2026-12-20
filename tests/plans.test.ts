import assert from 'node:assert/strict'
import { test } from 'vitest'
import { createCloudPlans, type CatalystPlanTable } from '../src/lib/catalystPlans.js'
import { normalizePlan, planDataLimit, serializePlan } from '../src/lib/plans.js'
import { appointments, checklist, hospitalBag } from '../src/data/planning.js'
import { guides } from '../src/data/guides.js'
import { sources } from '../src/data/sources.js'

test('normalizes untrusted plan data', () => {
  assert.deepEqual(normalizePlan('checklist', { done: ['folic-acid', 'folic-acid', 7, 'bad id!'], custom: [{ id: 'task-1', title: 'Call work', week: 99 }, { id: 'x' }] }),
    { done: ['folic-acid'], custom: [{ id: 'task-1', title: 'Call work', week: 42 }] })
  assert.deepEqual(normalizePlan('appointments', { entries: { booking: { date: 'soon', place: 'Clinic', notes: 3 } } }),
    { entries: { booking: { date: '', place: 'Clinic', notes: '' } }, custom: [] })
  assert.deepEqual(normalizePlan('birthPlan', null), {})
  assert.deepEqual(normalizePlan('hospitalBag', { packed: ['baby-nappies'], custom: 'nope' }), { packed: ['baby-nappies'], custom: [] })
})

test('keeps every plan inside the Catalyst column size', () => {
  const answers = Object.fromEntries(Array.from({ length: 30 }, (_, index) => [`q${index}`, 'x'.repeat(5000)]))
  assert.throws(() => serializePlan('birthPlan', answers), /too long/)
  assert.ok(serializePlan('birthPlan', { partner: 'Sam' }).length < planDataLimit)
})

test('content ids are unique and every source is known', () => {
  for (const list of [checklist, appointments, guides]) {
    const ids = list.map((item) => item.id)
    assert.equal(new Set(ids).size, ids.length)
  }
  for (const item of [...checklist, ...appointments]) assert.ok(item.source in sources, item.id)
  for (const guide of guides) for (const id of guide.sources) assert.ok(id in sources, guide.id)
  const bagIds = hospitalBag.flatMap((group) => group.items.map((item) => `${group.id}-${item.id}`))
  assert.equal(new Set(bagIds).size, bagIds.length)
})

function fixture(rows: { ROWID: string; CREATORID: string; MODIFIEDTIME: string; PlanKind: string; PlanData: string }[]) {
  const actions: unknown[][] = []
  const table: CatalystPlanTable = {
    async getPagedRows() { return { status: 200, content: rows } },
    async addRow(added) { actions.push(['insert', added]); return { status: 200 } },
    async updateRow(updated) { actions.push(['update', updated]); return { status: 200 } },
    rowId(id) { return { async delete() { actions.push(['delete', id]); return { status: 200 } } } },
  }
  return { plans: createCloudPlans(table, '11'), actions }
}

test('reads only the signed-in account’s plans and skips unreadable rows', async () => {
  const { plans } = fixture([
    { ROWID: '1', CREATORID: '11', MODIFIEDTIME: '2026-12-20', PlanKind: 'checklist', PlanData: '{"done":["rsv"]}' },
    { ROWID: '2', CREATORID: '12', MODIFIEDTIME: '2026-12-21', PlanKind: 'checklist', PlanData: '{"done":["booking"]}' },
    { ROWID: '3', CREATORID: '11', MODIFIEDTIME: '2026-12-21', PlanKind: 'birthPlan', PlanData: 'not json' },
  ])
  assert.deepEqual(await plans.read(), { checklist: { done: ['rsv'], custom: [] } })
})

test('updates the existing row for a plan kind, or inserts a list of one row', async () => {
  const existing = fixture([{ ROWID: '1', CREATORID: '11', MODIFIEDTIME: '2026-12-20', PlanKind: 'hospitalBag', PlanData: '{}' }])
  await existing.plans.save('hospitalBag', { packed: ['baby-nappies'], custom: [] })
  assert.deepEqual(existing.actions, [['update', [{ ROWID: '1', PlanKind: 'hospitalBag', PlanData: '{"packed":["baby-nappies"],"custom":[]}' }]]])

  const fresh = fixture([{ ROWID: '2', CREATORID: '12', MODIFIEDTIME: '2026-12-20', PlanKind: 'birthPlan', PlanData: '{}' }])
  await fresh.plans.save('birthPlan', { partner: 'Sam' })
  assert.deepEqual(fresh.actions, [['insert', [{ PlanKind: 'birthPlan', PlanData: '{"partner":"Sam"}' }]]])
})
