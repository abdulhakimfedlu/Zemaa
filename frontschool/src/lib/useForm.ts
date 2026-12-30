import { useState, type FormEvent } from 'react'
import { ApiError, messageOf } from '../api/errors'
import type { Rule } from './rules'

type Values = Record<string, string>

export type FormState<T extends Values> = {
  values: T
  errors: Partial<Record<keyof T, string>>
  /** A problem that belongs to no single field. */
  problem: string
  busy: boolean
  change: (name: keyof T & string, value: string) => void
  submit: (event: FormEvent, send: (values: T) => Promise<void>) => Promise<void>
  reset: () => void
}

const focusField = (name: string) => document.getElementById(name)?.focus()

/** Field names are also the ids of the inputs, so the first wrong field can get focus. */
export function useForm<T extends Values>(initial: T, rules: Partial<Record<keyof T, Rule>>): FormState<T> {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({})
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)

  function change(name: keyof T & string, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function submit(event: FormEvent, send: (values: T) => Promise<void>) {
    event.preventDefault()
    if (busy) return
    const found: Partial<Record<keyof T, string>> = {}
    for (const name of Object.keys(values) as (keyof T & string)[]) {
      found[name] = rules[name]?.(values[name], values)
    }
    setErrors(found)
    setProblem('')
    const firstWrong = Object.keys(values).find((name) => found[name])
    if (firstWrong) {
      focusField(firstWrong)
      return
    }

    setBusy(true)
    try {
      await send(values)
    } catch (error) {
      if (error instanceof ApiError && error.field && error.field in values) {
        setErrors({ [error.field]: error.message } as Partial<Record<keyof T, string>>)
        focusField(error.field)
      } else {
        setProblem(messageOf(error))
      }
    }
    setBusy(false)
  }

  function reset() {
    setValues(initial)
    setErrors({})
    setProblem('')
  }

  return { values, errors, problem, busy, change, submit, reset }
}
