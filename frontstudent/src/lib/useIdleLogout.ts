import { useEffect } from 'react'
import { logOut, touch } from '../api/studentApi'
import { showLogin } from '../data/link'

const maxIdle = 30 * 60 * 1000
const minute = 60 * 1000

/** Logs out after 30 minutes without use. The server counts the same time by itself. */
export function useIdleLogout() {
  useEffect(() => {
    if (!showLogin) return
    let usedAt = Date.now()
    let toldAt = 0

    function check() {
      if (Date.now() - usedAt >= maxIdle) logOut('You were logged out because nobody used this page for 30 minutes.')
    }
    function use() {
      // A phone that slept for an hour must not count the first tap as use.
      check()
      usedAt = Date.now()
      if (usedAt - toldAt < minute) return
      toldAt = usedAt
      touch()
    }

    const events = ['pointerdown', 'keydown', 'scroll', 'wheel'] as const
    events.forEach((name) => window.addEventListener(name, use, { passive: true }))
    document.addEventListener('visibilitychange', check)
    const timer = window.setInterval(check, 5000)
    use()
    return () => {
      events.forEach((name) => window.removeEventListener(name, use))
      document.removeEventListener('visibilitychange', check)
      window.clearInterval(timer)
    }
  }, [])
}
