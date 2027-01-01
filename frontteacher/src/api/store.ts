/*
 * PREVIEW ONLY: DELETE WHEN THE BACKEND IS READY.
 * Keeps the placeholder records in this browser. The other files in this folder are the
 * only ones that use it. Keep their functions' names, arguments and results, and swap
 * their bodies for requests.
 *
 * To see the list states, add one of these before the # in the address:
 *   ?preview=loading   ?preview=empty   ?preview=error
 */
import { sampleData } from '../data/sampleData'
import { notifyChange } from '../lib/changes'
import type { Database } from '../types'
import { ApiError } from './errors'

const storageKey = 'zema-teacher-data-1'

function load(): Database | null {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Database | null
    if (!saved) return null
    // What was added later is not in older saved records.
    const fresh = sampleData()
    return { ...fresh, ...saved, school: { ...fresh.school, ...saved.school } }
  } catch {
    return null
  }
}

let db = load() ?? sampleData()

// Another tab of this browser changed something, such as a reply in Demo preview.
window.addEventListener('storage', (event) => {
  if (event.key !== storageKey && event.key !== null) return
  db = load() ?? sampleData()
  notifyChange()
})

const pause = () => new Promise((resolve) => setTimeout(resolve, 120))
const previewState = () => new URLSearchParams(window.location.search).get('preview')

export const newId = () => crypto.randomUUID()

export const isOffline = () => !navigator.onLine || db.pretendOffline

export async function read<T>(work: (db: Database) => T, whenEmpty?: (data: T) => T): Promise<T> {
  const state = previewState()
  if (state === 'loading') return new Promise<T>(() => {})
  await pause()
  if (state === 'error') throw new ApiError('The information could not be loaded. Check your connection and try again.')
  const data = structuredClone(work(db))
  return state === 'empty' && whenEmpty ? whenEmpty(data) : data
}

/** Changes the records at once. Nothing is kept when `work` throws. */
export function changeNow<T>(work: (db: Database) => T): T {
  // Read again first, so two open tabs do not undo each other's changes.
  const next = load() ?? structuredClone(db)
  const result = structuredClone(work(next))
  db = next
  try {
    localStorage.setItem(storageKey, JSON.stringify(db))
  } catch {
    // Not kept for the next refresh, but the change still shows now.
  }
  notifyChange()
  return result
}

/** A change that needs the internet. */
export async function change<T>(work: (db: Database) => T): Promise<T> {
  await pause()
  if (isOffline()) throw new ApiError('No internet. Nothing was saved. Try again.')
  return changeNow(work)
}

export const peek = <T,>(work: (db: Database) => T): T => work(db)

export function forgetEverything() {
  try {
    localStorage.removeItem(storageKey)
  } catch {
    // Nothing was kept.
  }
  db = sampleData()
  notifyChange()
}
