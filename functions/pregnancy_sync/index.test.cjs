const assert = require('node:assert/strict')
const { once } = require('node:events')
const { after, before, test } = require('node:test')
const { mock } = require('node:test')
const catalyst = require('zcatalyst-sdk-node')
const app = require('./index.cjs')

const origin = 'https://littlewithin.example'
const records = new Map()
let server
let endpoint

before(async () => {
  process.env.LITTLEWITHIN_ORIGIN = origin
  mock.method(catalyst, 'initialize', (req, { scope }) => {
    if (scope === 'user') return {
      userManagement: () => ({ getCurrentUser: async () => {
        if (!req.headers.authorization) throw new Error('No session')
        return { user_id: req.headers.authorization }
      } }),
    }
    return {
      zcql: () => ({ executeZCQLQuery: async (query) => {
        const account = query.match(/ACCOUNT_ID = '(\d+)'/)?.[1]
        const row = records.get(account)
        return row ? [{ PregnancyPreferences: row }] : []
      } }),
      datastore: () => ({ table: () => ({
        insertRow: async (row) => records.set(row.ACCOUNT_ID, { ...row, ROWID: row.ACCOUNT_ID }),
        updateRow: async (row) => records.set(row.ROWID, { ...records.get(row.ROWID), ...row }),
        deleteRow: async (id) => records.delete(id),
      }) }),
    }
  })
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  endpoint = `http://127.0.0.1:${server.address().port}/api/littlewithin/pregnancy`
})

after(() => {
  delete process.env.LITTLEWITHIN_ORIGIN
  server?.close()
  mock.restoreAll()
})

const pref = { method: 'edd', date: '2026-10-17' }

function request(method, identity, options = {}) {
  const headers = { ...options.headers }
  if (identity) headers.Authorization = identity
  if (method !== 'GET') {
    headers.Origin = options.origin ?? origin
    headers['X-LittleWithin-Account'] = options.account ?? identity
  }
  if (options.body) headers['Content-Type'] = 'application/json'
  return fetch(endpoint, { method, headers, body: options.body ? JSON.stringify(options.body) : undefined })
}

test('requires a Catalyst user, the permitted origin, and the same account for writes', async () => {
  assert.equal((await request('GET')).status, 401)
  assert.equal((await request('GET', "1' OR 1=1")).status, 401)
  assert.equal((await request('PUT', '101', { origin: 'https://elsewhere.example', body: pref })).status, 403)
  assert.equal((await request('PUT', '202', { account: '101', body: pref })).status, 409)
  assert.equal((await request('PUT', '101', { body: { ...pref, date: '2026-02-29' } })).status, 400)
  assert.equal(records.size, 0)
})

test('stores only the authenticated user’s date and isolates and deletes account records', async () => {
  assert.equal((await request('PUT', '101', { body: { ...pref, ACCOUNT_ID: '202' } })).status, 204)
  const other = await request('GET', '202')
  assert.equal(other.headers.get('cache-control'), 'private, no-store')
  assert.deepEqual(await other.json(), { account: '202', preference: null })
  assert.deepEqual(await (await request('GET', '101')).json(), { account: '101', preference: pref })
  assert.equal((await request('DELETE', '101')).status, 204)
  assert.deepEqual(await (await request('GET', '101')).json(), { account: '101', preference: null })
})
