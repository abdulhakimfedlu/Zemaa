import { useEffect, useState, useSyncExternalStore } from 'react'
import { ApiError, messageOf } from '../api/errors'
import { getChangeCount, subscribeToChanges } from './changes'

type Load<T> = (arg: string) => Promise<T>
type Answer<T> = { load: Load<T>; arg: string; data?: T; error?: string; notFound?: boolean }

export type DataResult<T> = {
  data?: T
  error?: string
  notFound: boolean
  loading: boolean
  retry: () => void
}

/** Loads data and reloads it after any change. `load` must be a function from teacherApi. */
export function useData<T>(load: Load<T>, arg = ''): DataResult<T> {
  const changes = useSyncExternalStore(subscribeToChanges, getChangeCount)
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<Answer<T> | null>(null)

  useEffect(() => {
    let current = true
    load(arg).then(
      (data) => {
        if (current) setAnswer({ load, arg, data })
      },
      (error: unknown) => {
        if (!current) return
        setAnswer({ load, arg, error: messageOf(error), notFound: error instanceof ApiError && error.notFound })
      },
    )
    return () => {
      current = false
    }
  }, [load, arg, changes, attempt])

  const fresh = answer?.load === load && answer.arg === arg ? answer : null

  return {
    data: fresh?.data,
    error: fresh?.error,
    notFound: fresh?.notFound ?? false,
    loading: !fresh,
    retry: () => {
      setAnswer(null)
      setAttempt((value) => value + 1)
    },
  }
}
