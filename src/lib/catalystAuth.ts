import { createCloudPlans, type CatalystPlanTable } from './catalystPlans'
import { createCloudPreferences, type CatalystTable } from './catalystPreferences'
import type { PlanKind, Plans } from './plans'

interface CatalystSdk {
  auth: {
    isUserAuthenticated(): Promise<{ content: { user_id: string } }>
    signOut(redirectUrl: string): void | Promise<unknown>
    signIn(elementId: string, config: Record<string, unknown>): void
    signUp(details: Record<string, string>): Promise<unknown>
  }
  table: { tableId(name: 'PregnancyPreferences'): CatalystTable; tableId(name: 'PregnancyPlans'): CatalystPlanTable }
}

declare global {
  interface Window { catalyst?: CatalystSdk }
}

export const hasCatalystAccount = window.location.origin === 'https://littlewithin-dmwrkovt.onslate.com'
let sdkReady: Promise<CatalystSdk> | undefined
const getSdk = () => (sdkReady ??= loadSdk().catch((error: unknown) => {
  sdkReady = undefined
  throw error
}))

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const timeout = window.setTimeout(() => {
      script.remove()
      reject(new Error('Catalyst sign-in did not respond.'))
    }, 8000)
    script.src = src
    script.onload = () => { window.clearTimeout(timeout); resolve() }
    script.onerror = () => { window.clearTimeout(timeout); reject(new Error('Catalyst sign-in could not load.')) }
    document.head.append(script)
  })
}

async function loadSdk() {
  await loadScript('https://static.zohocdn.com/catalyst/sdk/js/4.6.1/catalystWebSDK.js')
  await loadScript('/__catalyst/sdk/init.js')
  if (!window.catalyst) throw new Error('Catalyst sign-in is unavailable.')
  return window.catalyst
}

export async function readCatalystAccount() {
  if (!hasCatalystAccount) return null
  const sdk = await getSdk()
  async function currentUserId() {
    const result = await sdk.auth.isUserAuthenticated()
    if (typeof result.content.user_id !== 'string') throw new Error('Catalyst did not identify the signed-in account.')
    return result.content.user_id
  }

  let userId: string
  try {
    userId = await currentUserId()
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 700) return null
    throw error
  }
  const preferences = createCloudPreferences(sdk.table.tableId('PregnancyPreferences'), userId)
  const plans = createCloudPlans(sdk.table.tableId('PregnancyPlans'), userId)
  return {
    read: preferences.read,
    async save(preference: Parameters<typeof preferences.save>[0]) {
      if (await currentUserId() !== userId) throw new Error('The signed-in account changed.')
      await preferences.save(preference)
    },
    readPlans: plans.read,
    async savePlan<K extends PlanKind>(kind: K, plan: Plans[K]) {
      if (await currentUserId() !== userId) throw new Error('The signed-in account changed.')
      await plans.save(kind, plan)
    },
    signOut: () => sdk.auth.signOut(window.location.origin + '/'),
  }
}

export type CatalystAccount = NonNullable<Awaited<ReturnType<typeof readCatalystAccount>>>

/** Renders Catalyst's embedded sign-in form, styled by public/auth/signin.css, into an element. */
export async function mountSignIn(elementId: string) {
  const sdk = await getSdk()
  sdk.auth.signIn(elementId, {
    css_url: `/auth/signin.css?v=${__SIGNIN_CSS_VERSION__}`,
    service_url: '/',
    is_customize_forgot_password: false,
  })
}

export type SignUpDetails = { firstName: string; lastName: string; email: string }

/** Registers a new App User. Catalyst emails them a link to confirm the account and set a password. */
export async function signUp({ firstName, lastName, email }: SignUpDetails) {
  const sdk = await getSdk()
  await sdk.auth.signUp({
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    email_id: email.trim(),
    platform_type: 'web',
    redirect_url: window.location.origin + '/',
  })
}
