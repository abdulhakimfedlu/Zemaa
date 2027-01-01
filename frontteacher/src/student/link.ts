/*
 * DEMO ONLY: DELETE THIS FOLDER WHEN THE BACKEND IS READY.
 * There is no server yet. frontstudent opens this app in a hidden frame and sends it
 * questions, so both apps use the same records of this browser. This file plays the server:
 * it takes the student from the log in and answers only what that student may see.
 * It is not real protection, because someone can read everything a browser keeps.
 */
import { sendDue } from '../api/attendanceApi'
import { ApiError } from '../api/errors'
import { subscribeToChanges } from '../lib/changes'
import { answer, StudentError } from './server'

type Question = { id: number; path: string; body?: unknown; token?: string | null }

/** Only an app on this same computer or address may ask. */
const isOwn = (origin: string) => {
  try {
    return new URL(origin).hostname === window.location.hostname
  } catch {
    return false
  }
}

window.addEventListener('message', async (event: MessageEvent<Question>) => {
  if (event.source !== window.parent || !isOwn(event.origin) || typeof event.data?.path !== 'string') return
  const { id, path, body, token } = event.data
  const reply = (message: object) => window.parent.postMessage({ id, ...message }, event.origin)
  try {
    reply({ data: (await answer(path, body, token ?? '')) ?? null })
  } catch (error) {
    if (error instanceof ApiError) reply({ error: error.message, field: error.field, code: error instanceof StudentError ? error.code : undefined })
    else reply({ error: 'Something went wrong. Please try again.' })
  }
})

// The undo time also ends when no teacher has the app open.
window.setInterval(() => sendDue(), 2000)

// These carry no data, only "ask again" and "ready".
subscribeToChanges(() => window.parent.postMessage({ changed: true }, '*'))
window.parent.postMessage({ ready: true }, '*')
