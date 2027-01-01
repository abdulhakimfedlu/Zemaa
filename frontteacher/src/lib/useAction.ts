import { useState } from 'react'
import { messageOf } from '../api/errors'

/** Runs one thing at a time and keeps the message when it fails. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  async function run(work: () => Promise<unknown>) {
    if (busy) return false
    setBusy(true)
    setProblem('')
    try {
      await work()
      return true
    } catch (error) {
      setProblem(messageOf(error))
      return false
    } finally {
      setBusy(false)
    }
  }

  return { busy, problem, run }
}
