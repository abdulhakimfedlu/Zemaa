import type { Child, Me } from '../types'

const key = (parent: string) => `zema-parent-child-${parent}`

/** The child that was chosen last, or the first one. */
export function lastChild({ id, children }: Me): Child | undefined {
  let last: string | null = null
  try {
    last = localStorage.getItem(key(id))
  } catch {
    // Storage can be blocked. The first child is then shown.
  }
  return children.find((child) => child.id === last) ?? children.at(0)
}

export function keepChild(parent: string, child: string) {
  try {
    localStorage.setItem(key(parent), child)
  } catch {
    // Not remembered after a refresh.
  }
}
