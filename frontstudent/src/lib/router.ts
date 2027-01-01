import { useSyncExternalStore } from 'react'

/* Page addresses live after the #, so a refresh works on any web server. */

let navigated = false
window.addEventListener('hashchange', () => {
  navigated = true
})

const currentPath = () => window.location.hash.slice(1).split('?')[0] || '/'

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

export const usePath = () => useSyncExternalStore(subscribe, currentPath)

export function navigate(path: string) {
  window.location.hash = path
}

/** False until the first move between pages, so the first load does not steal focus. */
export const hasNavigated = () => navigated
