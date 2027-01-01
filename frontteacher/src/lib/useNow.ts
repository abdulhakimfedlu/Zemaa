import { useEffect, useState } from 'react'

/** The time now, renewed every few seconds. */
export function useNow(seconds = 5) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), seconds * 1000)
    return () => window.clearInterval(timer)
  }, [seconds])
  return now
}
