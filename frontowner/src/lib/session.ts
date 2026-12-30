import { useSyncExternalStore } from 'react'

/*
 * NOT SECURE: PREVIEW ONLY.
 * This only remembers which screen to show. It protects nothing.
 * The backend must decide who is logged in. See logIn in src/api/ownerApi.ts.
 */

const key = 'zema-owner-preview-session'
const listeners = new Set<() => void>()

function readSession() {
  try {
    return sessionStorage.getItem(key) === 'yes'
  } catch {
    return false
  }
}

let loggedIn = readSession()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useLoggedIn = () => useSyncExternalStore(subscribe, () => loggedIn)

export function setLoggedIn(value: boolean) {
  loggedIn = value
  try {
    if (value) sessionStorage.setItem(key, 'yes')
    else sessionStorage.removeItem(key)
  } catch {
    // Storage can be blocked. The person then logs in again after a refresh.
  }
  listeners.forEach((listener) => listener())
}
