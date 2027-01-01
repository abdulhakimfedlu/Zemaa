import { useSyncExternalStore } from 'react'
import { showLogin } from '../data/link'
import { forgetLoaded } from './loaded'

/*
 * The token comes from the log in. It says who the student is, and the server checks it on
 * every question. It is kept only in this tab, because phones and computers are often shared.
 */
const key = showLogin ? 'zema-student-token' : 'zema-student-open'
const listeners = new Set<() => void>()

/** `note` tells the student why the log in page is open. */
type Session = { token: string | null; note: string }

function read(): Session {
  try {
    return { token: sessionStorage.getItem(key), note: '' }
  } catch {
    return { token: null, note: '' }
  }
}

let session = read()

function change(next: Session) {
  session = next
  // The next person on this phone must not see anything of this one.
  forgetLoaded()
  try {
    if (next.token) sessionStorage.setItem(key, next.token)
    else sessionStorage.removeItem(key)
  } catch {
    // Storage can be blocked. The student then logs in again after a refresh.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const currentToken = () => session.token
export const useSession = () => useSyncExternalStore(subscribe, () => session)

export const startLogin = (token: string) => change({ token, note: '' })

export function endLogin(note = '') {
  change({ token: null, note })
  // The next log in starts at Home.
  if (showLogin) window.location.hash = '/'
}
