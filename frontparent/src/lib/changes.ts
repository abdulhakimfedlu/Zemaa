/** Tells every open list to reload after something was changed. */
const listeners = new Set<() => void>()
let count = 0

export function notifyChange() {
  count += 1
  listeners.forEach((listener) => listener())
}

export function subscribeToChanges(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const getChangeCount = () => count
