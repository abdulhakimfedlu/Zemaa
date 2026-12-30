/*
 * Talks to demo-server, where the home page saves registration requests.
 * Demo only: there is no log in. The real backend must check the owner on every call.
 */
import { serverUrl } from '../data/server'
import type { RequestMessage } from '../types'
import { ApiError } from './errors'

export const offline = 'We cannot connect right now. Try again.'

export type ServerRequest = {
  code: string
  status: 'Received' | 'Checking' | 'Question for you' | 'Approved' | 'Declined'
  sentAt: string
  schoolName: string
  city: string
  schoolPhone: string
  email: string
  students: string
  fullName: string
  position: string
  mobile: string
  licenseNumber: string
  licenseFile: string
  plan: string
  declineReason: string
  messages: RequestMessage[]
  disputes: { id: string; email: string; phone: string; at: string }[]
}

/** A GET without a body, a POST with one. */
export async function server<T>(path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${serverUrl}${path}`, {
      signal: AbortSignal.timeout(4000),
      ...(body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    })
  } catch {
    throw new ApiError(offline)
  }
  const answer = (await response.json().catch(() => null)) as (T & { error?: string }) | null
  if (response.ok && answer) return answer
  throw new ApiError(answer?.error ?? offline)
}
