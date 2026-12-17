import { parseDate, type PregnancyPreference } from './pregnancy'

type Account = { id: string; preference: PregnancyPreference | null }
const endpoint = '/api/littlewithin/pregnancy'
export const syncEnabled = import.meta.env.VITE_LITTLEWITHIN_SYNC === 'true'

export async function loadAccount(): Promise<Account | null> {
  const response = await fetch(endpoint, { cache: 'no-store', credentials: 'same-origin' })
  if (response.status === 401) return null
  if (!response.ok) throw new Error('Account lookup failed')
  const { account, preference } = await response.json()
  if (typeof account !== 'string' || !/^\d{1,30}$/.test(account)) throw new Error('Invalid account')
  if (preference !== null && (!preference || typeof preference.date !== 'string'
    || !parseDate(preference.date) || !['edd', 'lmp'].includes(preference.method))) {
    throw new Error('Invalid saved date')
  }
  return { id: account, preference }
}

export async function saveAccountPreference(account: string, preference: PregnancyPreference | null) {
  const response = await fetch(endpoint, {
    method: preference ? 'PUT' : 'DELETE',
    cache: 'no-store',
    credentials: 'same-origin',
    headers: {
      'X-LittleWithin-Account': account,
      ...(preference ? { 'Content-Type': 'application/json' } : {}),
    },
    body: preference ? JSON.stringify(preference) : undefined,
  })
  if (!response.ok) throw new Error('Account save failed')
}

export const signInUrl = '/__catalyst/auth/login?redirect_url=%2F'

export async function signOut() {
  const { zcAuth } = await import('@zcatalyst/auth/web')
  await zcAuth.init()
  await zcAuth.signOut('/')
}
