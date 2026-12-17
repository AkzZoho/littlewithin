import { openDB, type DBSchema } from 'idb'
import type { PregnancyPreference } from './pregnancy'

interface LocalJournal extends DBSchema {
  preferences: {
    key: 'pregnancy'
    value: PregnancyPreference
  }
}

const database = () => openDB<LocalJournal>('littlewithin', 1, {
  upgrade(db) {
    db.createObjectStore('preferences')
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
