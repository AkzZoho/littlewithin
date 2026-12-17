const express = require('express')
const catalyst = require('zcatalyst-sdk-node')

const app = express()
const tableName = 'PregnancyPreferences'
app.disable('x-powered-by')
app.use((_req, res, next) => {
  res.set('Cache-Control', 'private, no-store')
  next()
})
app.use(express.json({ limit: '1kb' }))

function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(value + 'T00:00:00Z')
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

app.use(async (req, res) => {
  if (!['GET', 'PUT', 'DELETE'].includes(req.method)) {
    return res.set('Allow', 'GET, PUT, DELETE').status(405).json({ error: 'method_not_allowed' })
  }

  const expectedOrigin = process.env.LITTLEWITHIN_ORIGIN
  if (!expectedOrigin) return res.status(503).json({ error: 'sync_unavailable' })
  if (req.method !== 'GET' && req.get('Origin') !== expectedOrigin) {
    return res.status(403).json({ error: 'origin_not_allowed' })
  }

  let account
  try {
    const user = await catalyst.initialize(req, { scope: 'user' }).userManagement().getCurrentUser()
    account = user?.user_id
  } catch {
    // Fail closed if the Catalyst user cannot be verified.
    return res.status(401).json({ error: 'sign_in_required' })
  }
  // Catalyst user IDs are decimal strings. This also bounds interpolation into ZCQL.
  if (typeof account !== 'string' || !/^\d{1,30}$/.test(account)) {
    return res.status(401).json({ error: 'sign_in_required' })
  }

  if (req.method !== 'GET' && req.get('X-LittleWithin-Account') !== account) {
    return res.status(409).json({ error: 'session_changed' })
  }

  try {
    const backend = catalyst.initialize(req, { scope: 'admin' })
    const matches = await backend.zcql().executeZCQLQuery(
      `SELECT ROWID, DATE_METHOD, SOURCE_DATE FROM ${tableName} WHERE ACCOUNT_ID = '${account}' LIMIT 1`,
    )
    const row = matches[0]?.[tableName]
    const table = backend.datastore().table(tableName)

    if (req.method === 'GET') {
      return res.json({
        account,
        preference: row ? { method: row.DATE_METHOD, date: row.SOURCE_DATE } : null,
      })
    }
    if (req.method === 'DELETE') {
      if (row) await table.deleteRow(row.ROWID)
      return res.status(204).end()
    }

    const { method, date } = req.body ?? {}
    if (!['lmp', 'edd'].includes(method) || !isDate(date)) {
      return res.status(400).json({ error: 'invalid_date' })
    }

    const record = { DATE_METHOD: method, SOURCE_DATE: date }
    if (row) await table.updateRow({ ROWID: row.ROWID, ...record })
    else await table.insertRow({ ACCOUNT_ID: account, ...record })
    return res.status(204).end()
  } catch {
    // Date values and provider error payloads must stay out of function logs.
    return res.status(503).json({ error: 'sync_unavailable' })
  }
})

app.use((_error, _req, res, _next) => res.status(400).json({ error: 'invalid_request' }))

module.exports = app
