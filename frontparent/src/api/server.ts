/*
 * THE ONLY FILE TO REPLACE WHEN THE BACKEND IS READY: keep `server` and use fetch inside it.
 * For now it asks frontteacher, in a hidden frame, so both apps use the same records.
 * The answers are made in frontteacher/src/parent.
 */
import { otherUrls, teacherUrl } from '../data/link'
import { notifyChange } from '../lib/changes'
import { currentToken, forgetParent } from '../lib/currentParent'
import { ApiError, type ErrorCode } from './errors'

type Answer = { ready?: true; changed?: true; id?: number; data?: unknown; error?: string; field?: string; code?: ErrorCode }

const offline = () => new ApiError('We cannot connect now. Check your internet and try again.', { code: 'offline' })

const waiting = new Map<number, (answer: Answer) => void>()
let lastId = 0

/** Opens the hidden frame and waits until frontteacher says it is ready. */
function openFrame(url: string): Promise<Window> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe')
    frame.hidden = true
    frame.title = 'Data of this demo'
    frame.src = `${url}/?parent-link`
    const origin = new URL(url).origin

    function listen(event: MessageEvent<Answer>) {
      if (event.source !== frame.contentWindow || event.origin !== origin) return
      if (event.data.ready) {
        window.clearTimeout(timer)
        resolve(frame.contentWindow!)
      } else if (event.data.changed) {
        notifyChange()
      } else if (event.data.id !== undefined) {
        waiting.get(event.data.id)?.(event.data)
      }
    }
    const timer = window.setTimeout(() => {
      window.removeEventListener('message', listen)
      frame.remove()
      reject(offline())
    }, 6000)
    window.addEventListener('message', listen)
    document.body.append(frame)
  })
}

const isTeacherApp = async (url: string) => (await (await fetch(url, { signal: AbortSignal.timeout(3000) })).text()).includes('<title>Zema Learn Teacher</title>')

async function connect() {
  let url = teacherUrl
  if (!(await isTeacherApp(url).catch(() => false))) {
    const found = await Promise.all(otherUrls.map(async (other) => ((await isTeacherApp(other).catch(() => false)) ? other : '')))
    url = found.find(Boolean) ?? ''
  }
  if (!url) throw new ApiError('The sample data comes from frontteacher. Start it too, then try again.', { code: 'offline' })
  return { frame: await openFrame(url), origin: new URL(url).origin }
}

let link: ReturnType<typeof connect> | undefined

export async function server<T>(path: string, body?: unknown): Promise<T> {
  if (!navigator.onLine) throw offline()
  const token = currentToken()
  link ??= connect()
  const { frame, origin } = await link.catch((error: unknown) => {
    // The next question tries to connect again.
    link = undefined
    throw error
  })

  const id = ++lastId
  const answer = await new Promise<Answer>((resolve) => {
    const timer = window.setTimeout(() => resolve({ error: offline().message, code: 'offline' }), 8000)
    waiting.set(id, (value) => {
      window.clearTimeout(timer)
      resolve(value)
    })
    frame.postMessage({ id, path, body, token }, origin)
  })
  waiting.delete(id)

  if (!answer.error) return answer.data as T
  // A parent who was chosen after this question is left alone.
  if (answer.code === 'log-in' && token && currentToken() === token) forgetParent()
  throw new ApiError(answer.error, answer)
}

// Back on the internet: everything that is open loads again.
window.addEventListener('online', notifyChange)
