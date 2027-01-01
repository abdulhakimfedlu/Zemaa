import { useEffect, useState } from 'react'
import { messageOf } from '../api/errors'
import { openSample } from '../api/studentApi'
import { Logo } from '../components/ui/Logo'
import { ErrorState } from '../components/ui/States'

/** DEMO ONLY: opens the sample student while there is no log in page. See showLogin in data/link.ts. */
export function OpeningPage() {
  const [attempt, setAttempt] = useState(0)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    let current = true
    openSample().catch((error: unknown) => current && setProblem(messageOf(error)))
    return () => {
      current = false
    }
  }, [attempt])

  function retry() {
    setProblem('')
    setAttempt((value) => value + 1)
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col justify-center gap-6 px-4 py-10">
      <div className="mx-auto">
        <Logo />
      </div>
      {problem ? <ErrorState message={problem} onRetry={retry} /> : <p role="status" className="text-center text-soft">Loading...</p>}
    </main>
  )
}
