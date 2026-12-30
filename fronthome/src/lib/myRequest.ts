import { useEffect, useState } from 'react'
import { isRequestOpen } from '../api/requestApi'
import { hero } from '../data/home'
import { links } from '../data/register'

/* The only thing this browser remembers about a sent request is its number. */
const key = 'zema-my-request'

export function getMine() {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function saveMine(number: string) {
  try {
    localStorage.setItem(key, number)
  } catch {
    // The visitor can still open the request with their email.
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
      const number = getMine()
      void (number ? isRequestOpen(number) : Promise.resolve(false)).then(setOpen)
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

  return open ? { label: 'Check my request', href: `${links.status}?number=${getMine()}` } : hero.cta
}
