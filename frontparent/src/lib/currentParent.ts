import { useSyncExternalStore } from 'react'
import { firstSampleParent } from '../data/link'
import { forgetLoaded } from './loaded'

/*
 * THE ONLY PLACE THAT KNOWS WHO THE PARENT IS.
 *
 * The server gives a token, and every question carries it. Pages never name the parent.
 * NOT SECURE YET: now the token belongs to the sample parent chosen in the "Demo only" bar.
 * For the real log in, call `startParent` with the token it returns, and delete the parts
 * marked DEMO ONLY. No page has to change.
 */
const tokenKey = 'zema-parent-token'
const sampleKey = 'zema-parent-sample'
const listeners = new Set<() => void>()

function read(storage: () => Storage, key: string) {
  try {
    return storage().getItem(key)
  } catch {
    return null
  }
}

function keep(storage: () => Storage, key: string, value: string | null) {
  try {
    if (value === null) storage().removeItem(key)
    else storage().setItem(key, value)
  } catch {
    // Storage can be blocked. The choice then lasts until a refresh.
  }
}

// Only for this tab, because phones are often shared.
let token = read(() => sessionStorage, tokenKey)

function change(next: string | null) {
  token = next
  // The next parent must not see anything of this one.
  forgetLoaded()
  keep(() => sessionStorage, tokenKey, next)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const currentToken = () => token
export const useToken = () => useSyncExternalStore(subscribe, currentToken)

export const startParent = (next: string) => change(next)
export const forgetParent = () => change(null)

/* ---------- DEMO ONLY ---------- */

export const sampleParent = () => read(() => localStorage, sampleKey) ?? firstSampleParent

/** The app then opens again as this parent, at Home. */
export function chooseSampleParent(id: string) {
  keep(() => localStorage, sampleKey, id)
  window.location.hash = '/'
  forgetParent()
}
