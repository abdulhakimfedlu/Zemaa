import { serverUrl } from '../data/server'
import { RequestError } from './requestError'

export const offline = 'We cannot connect right now. Try again.'

/** One call to the server. Its own error messages are safe to show. */
export async function server<T>(path: string, body: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${serverUrl}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) })
  } catch {
    throw new RequestError(offline)
  }
  const answer = (await response.json().catch(() => null)) as (T & { error?: string; retryAt?: number }) | null
  if (response.ok && answer) return answer
  throw new RequestError(answer?.error ?? offline, { status: response.status, retryAt: answer?.retryAt })
}
