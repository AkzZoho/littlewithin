import { openDB, type DBSchema } from 'idb'
import type { PregnancyPreference } from './pregnancy'
import { normalizePlan, planKinds, type PlanKind, type Plans } from './plans'

interface LocalJournal extends DBSchema {
  preferences: {
    key: 'pregnancy'
    value: PregnancyPreference
  }
  plans: {
    key: PlanKind
    value: unknown
  }
}

const database = () => openDB<LocalJournal>('littlewithin', 2, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('preferences')) db.createObjectStore('preferences')
    if (!db.objectStoreNames.contains('plans')) db.createObjectStore('plans')
  },
})

export async function readPreference() {
  const db = await database()
  try {
    return await db.get('preferences', 'pregnancy')
  } finally {
    db.close()
  }
}

export async function savePreference(preference: PregnancyPreference | null) {
  const db = await database()
  try {
    if (preference) await db.put('preferences', preference, 'pregnancy')
    else await db.delete('preferences', 'pregnancy')
  } finally {
    db.close()
  }
}

export async function readLocalPlans(): Promise<Partial<Plans>> {
  const db = await database()
  try {
    const plans: Partial<Record<PlanKind, unknown>> = {}
    for (const kind of planKinds) {
      const value = await db.get('plans', kind)
      if (value !== undefined) plans[kind] = normalizePlan(kind, value)
    }
    return plans as Partial<Plans>
  } finally {
    db.close()
  }
}

export async function saveLocalPlan<K extends PlanKind>(kind: K, plan: Plans[K]) {
  const db = await database()
  try {
    await db.put('plans', normalizePlan(kind, plan), kind)
  } finally {
    db.close()
  }
}
