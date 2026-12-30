/*
 * Payments go through demo-server, which alone talks to Chapa (test mode).
 * Only the school and the chosen plan are sent. The server decides the price.
 * BACKEND: take the school from the login, never from the browser.
 */
import { serverUrl } from '../data/server'
import type { Billing, Payment } from '../types'
import { ApiError } from './errors'
import { applyBilling } from './schoolApi'

export const offline = 'We cannot connect right now. Try again.'

const school = 'hope-school'

async function server<T>(path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${serverUrl}/school-billing/${school}${path}`, {
      // Long enough for the server to wait for Chapa.
      signal: AbortSignal.timeout(40_000),
      ...(body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    })
  } catch {
    throw new ApiError(offline)
  }
  const answer = (await response.json().catch(() => null)) as (T & { error?: string }) | null
  if (response.ok && answer) return answer
  throw new ApiError(answer?.error ?? offline)
}

let last: Billing | undefined

function keep(billing: Billing) {
  last = billing
  applyBilling(billing.school)
  return billing
}

/** If the server stops answering, what was last seen stays on the page, marked as old. */
export async function getBilling(): Promise<Billing> {
  try {
    return keep(await server<Billing>(''))
  } catch (error) {
    if (last) return { ...last, offline: true }
    throw error
  }
}

/** Run when the Payments page opens, so anything still pending is checked. */
export const openBilling = async () => keep(await server<Billing>('/open', {}))

export const startPayment = (plan: string) => server<{ payment: Payment; open: boolean }>('/pay', { plan })

export const checkPayment = async (reference: string) => keep(await server<Billing>('/check', { reference }))
