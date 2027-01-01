/*
 * DEMO ONLY. A token says which parent is asking. The real log in will give it, after it
 * has checked the phone number and password. Now it is given for the sample parent that was chosen.
 */
const key = 'zema-parent-sessions'
const lasts = 12 * 60 * 60 * 1000

type Sessions = Record<string, { parentId: string; startedAt: number }>

function load(): Sessions {
  try {
    const all = JSON.parse(localStorage.getItem(key) ?? '{}') as Sessions
    return Object.fromEntries(Object.entries(all).filter(([, session]) => Date.now() - session.startedAt < lasts))
  } catch {
    return {}
  }
}

export function startSession(parentId: string) {
  const token = crypto.randomUUID()
  localStorage.setItem(key, JSON.stringify({ ...load(), [token]: { parentId, startedAt: Date.now() } }))
  return token
}

export const parentOf = (token: string): string | undefined => load()[token]?.parentId
