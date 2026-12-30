import { useSyncExternalStore } from 'react'

let message = ''
let timer: number | undefined
const listeners = new Set<() => void>()

function setMessage(value: string) {
  message = value
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Shows a short message such as "School approved". */
export function showToast(text: string) {
  window.clearTimeout(timer)
  setMessage(text)
  timer = window.setTimeout(() => setMessage(''), 5000)
}

export const hideToast = () => setMessage('')
export const useToast = () => useSyncExternalStore(subscribe, () => message)
