import { useEffect, useState } from 'react'
import { checkStatus } from '../api/requestApi'
import { RequestError } from '../api/requestError'
import { hero } from '../data/home'
import { links } from '../data/register'

/* The only thing this browser remembers about a sent request is its code. */
const key = 'zema-my-code'

export function getMine() {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function saveMine(code: string) {
  try {
    localStorage.setItem(key, code)
  } catch {
    // The visitor still has the code on their card.
  }
  window.dispatchEvent(new Event(key))
}

export function forgetMine() {
  localStorage.removeItem(key)
  window.dispatchEvent(new Event(key))
}

/** The main button: "Register your school", or "Check my request" while one is open. */
export function useMainAction() {
  const [open, setOpen] = useState(() => !!getMine())

  useEffect(() => {
    function check() {
      const code = getMine()
      if (!code) return setOpen(false)
      checkStatus(code).then(
        (found) => setOpen(found.status !== 'Approved' && found.status !== 'Declined'),
        (error: unknown) => {
          // A code the server no longer has is forgotten. With the server off, nothing changes.
          if (error instanceof RequestError && error.status === 404) forgetMine()
        },
      )
    }
    check()
    // Changes on this page, and in other tabs.
    window.addEventListener(key, check)
    window.addEventListener('storage', check)
    return () => {
      window.removeEventListener(key, check)
      window.removeEventListener('storage', check)
    }
  }, [])

  return open ? { label: 'Check my request', short: 'My request', href: links.status } : { ...hero.cta, short: hero.navCta }
}
