import { useSyncExternalStore } from 'react'
import { sampleTeacher, showLogin } from '../data/demo'

/*
 * NOT SECURE: PREVIEW ONLY.
 * This only remembers which sample teacher to show. It protects nothing.
 * The backend must decide who is logged in and what they may see.
 */
const key = 'zema-teacher-preview-id'
const listeners = new Set<() => void>()

function readTeacher() {
  const opening = showLogin ? null : sampleTeacher.id
  try {
    return localStorage.getItem(key) ?? opening
  } catch {
    return opening
  }
}

let teacher = readTeacher()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const currentTeacher = () => teacher
export const useTeacher = () => useSyncExternalStore(subscribe, currentTeacher)

export function setTeacher(id: string | null) {
  teacher = id
  try {
    if (id) localStorage.setItem(key, id)
    else localStorage.removeItem(key)
  } catch {
    // Storage can be blocked. The sample teacher then opens again after a refresh.
  }
  listeners.forEach((listener) => listener())
}
