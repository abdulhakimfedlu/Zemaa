import { useEffect, useState } from 'react'

const duration = 800
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Counts up to a number once, when it first appears. */
export function CountUp({ to }: { to: number }) {
  const [part, setPart] = useState(() => (still() ? 1 : 0))

  useEffect(() => {
    if (still()) return
    let frame = 0
    let start = 0
    const step = (now: number) => {
      start ||= now
      const time = Math.min(1, (now - start) / duration)
      setPart(1 - (1 - time) ** 3)
      if (time < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <>
      <span aria-hidden="true">{Math.round(to * part).toLocaleString('en')}</span>
      <span className="sr-only">{to}</span>
    </>
  )
}
