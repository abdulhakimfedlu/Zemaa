/*
 * DEMO ONLY: DELETE THIS FOLDER WHEN THE BACKEND IS READY.
 * There is no server yet. frontstudent and frontparent open this app in a hidden frame and send
 * it questions, so all apps use the same records of this browser. student/server.ts and
 * parent/server.ts play the server: they take the person from the token, and answer only what
 * that person may see.
 * It is not real protection, because someone can read everything a browser keeps.
 */
import { sendDue } from '../api/attendanceApi'
import { ApiError } from '../api/errors'
import { subscribeToChanges } from '../lib/changes'
import { FamilyError } from './errors'

type Question = { id: number; path: string; body?: unknown; token?: string | null }

/** Only an app on this same computer or address may ask. */
const isOwn = (origin: string) => {
  try {
    return new URL(origin).hostname === window.location.hostname
  } catch {
    return false
  }
}

type Answer = (path: string, body: unknown, token: string) => Promise<unknown>

export function startLink(answer: Answer) {
  window.addEventListener('message', async (event: MessageEvent<Question>) => {
    if (event.source !== window.parent || !isOwn(event.origin) || typeof event.data?.path !== 'string') return
    const { id, path, body, token } = event.data
    const reply = (message: object) => window.parent.postMessage({ id, ...message }, event.origin)
    try {
      reply({ data: (await answer(path, body, token ?? '')) ?? null })
    } catch (error) {
      if (error instanceof ApiError) reply({ error: error.message, field: error.field, code: error instanceof FamilyError ? error.code : undefined })
      else reply({ error: 'Something went wrong. Please try again.' })
    }
  })

  // The undo time also ends when no teacher has the app open.
  window.setInterval(() => sendDue(), 2000)

  // These carry no data, only "ask again" and "ready".
  subscribeToChanges(() => window.parent.postMessage({ changed: true }, '*'))
  window.parent.postMessage({ ready: true }, '*')
}
