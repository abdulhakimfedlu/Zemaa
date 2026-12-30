import { useState } from 'react'
import { RequestError } from '../../api/requestApi'
import { clock } from '../../lib/checks'

/** Runs one request at a time and keeps its error message. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function run(work: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await work()
    } catch (error) {
      const later = error instanceof RequestError && error.retryAt
      setMessage(`${(error as Error).message}${later ? ` Try again at ${clock(later)}.` : ''}`)
    }
    setBusy(false)
  }

  return { busy, message, setMessage, run }
}
