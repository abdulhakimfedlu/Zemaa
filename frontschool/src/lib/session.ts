import { useSyncExternalStore } from 'react'

/*
 * NOT SECURE: PREVIEW ONLY.
 * This only remembers which screen to show. It protects nothing.
 * The backend must decide who is logged in and which school they belong to.
 */

/** 'sample' is Hope School with records. 'new' is a school on its first day. */
export type Session = 'sample' | 'new' | null

const key = 'zema-school-preview-session'
const listeners = new Set<() => void>()

function readSession(): Session {
  try {
    const saved = sessionStorage.getItem(key)
    return saved === 'sample' || saved === 'new' ? saved : null
  } catch {
    return null
  }
}

let session = readSession()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const currentSession = () => session
export const useSession = () => useSyncExternalStore(subscribe, currentSession)

export function setSession(value: Session) {
  session = value
  try {
    if (value) sessionStorage.setItem(key, value)
    else sessionStorage.removeItem(key)
  } catch {
    // Storage can be blocked. The person then logs in again after a refresh.
  }
  listeners.forEach((listener) => listener())
}
