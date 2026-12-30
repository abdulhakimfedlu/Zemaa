import { useEffect, useState } from 'react'

/** Seconds left until `until`, counting down once a second. */
export function useCountdown(until: number) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!until) return
    const tick = () => setNow(Date.now())
    const first = setTimeout(tick, 0)
    const timer = setInterval(tick, 1000)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [until])

  return Math.max(0, Math.ceil((until - now) / 1000))
}
