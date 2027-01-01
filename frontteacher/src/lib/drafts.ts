/* Keeps what a teacher typed but could not save yet, also after a refresh. Only in this browser. */
const start = 'zema-teacher-draft|'

export function getDraft(key: string): string | null {
  try {
    return localStorage.getItem(start + key)
  } catch {
    return null
  }
}

/** `null` forgets it. */
export function setDraft(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(start + key)
    else localStorage.setItem(start + key, value)
  } catch {
    // Storage can be blocked. The text then stays only until the page is left.
  }
}

/** The keys of every draft that starts with `part`. */
export function draftKeys(part = ''): string[] {
  try {
    return Object.keys(localStorage).filter((key) => key.startsWith(start + part)).map((key) => key.slice(start.length))
  } catch {
    return []
  }
}
