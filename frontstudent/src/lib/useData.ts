import { useEffect, useState, useSyncExternalStore } from 'react'
import { ApiError, messageOf, type ErrorCode } from '../api/errors'
import { getChangeCount, subscribeToChanges } from './changes'
import { getLoaded, keepLoaded } from './loaded'

type Load<T> = (arg: string) => Promise<T>
type Answer<T> = { load: Load<T>; arg: string; data?: T; error?: string; code?: ErrorCode; old?: boolean }

export type DataResult<T> = {
  data?: T
  error?: string
  code?: ErrorCode
  /** There is no internet, and `data` is from before. */
  old: boolean
  loading: boolean
  retry: () => void
}

/** Loads data and loads it again after any change. `load` must be a function from studentApi. */
export function useData<T>(load: Load<T>, arg = ''): DataResult<T> {
  const changes = useSyncExternalStore(subscribeToChanges, getChangeCount)
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<Answer<T> | null>(null)

  useEffect(() => {
    let current = true
    load(arg).then(
      (data) => {
        if (!current) return
        keepLoaded(load, arg, data)
        setAnswer({ load, arg, data })
      },
      (error: unknown) => {
        if (!current) return
        const code = error instanceof ApiError ? error.code : undefined
        const before = code === 'offline' ? (getLoaded(load, arg) as T | undefined) : undefined
        setAnswer(before === undefined ? { load, arg, error: messageOf(error), code } : { load, arg, data: before, old: true })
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
    code: fresh?.code,
    old: fresh?.old ?? false,
    loading: !fresh,
    retry: () => {
      setAnswer(null)
      setAttempt((value) => value + 1)
    },
  }
}
