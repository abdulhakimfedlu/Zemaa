import { findPlan } from '../data/plans'
import { fileProblem } from '../lib/checks'
import { RequestError } from './requestError'
import { server } from './server'

export { RequestError }

/*
 * Registering and checking a request.
 *
 * Requests are saved by the demo server (see demo-server), which also creates the code.
 * The email and phone codes and the limits below are still only simulated in this browser.
 *
 * BACKEND MUST DO: send and check those codes, repeat the limits, check the license number,
 * phone, file type and size, the plan's student limit and the bot field, and send the emails
 * in data/emails.ts.
 *
 * TRIAL (backend): one free trial per license number, even with a new email or phone.
 * It starts at the first log in or 14 days after approval, whichever is first.
 */

export type RequestStatus = 'Received' | 'Checking' | 'Question for you' | 'Approved' | 'Declined'

export type Answers = {
  schoolName: string
  schoolType: string
  levels: string[]
  city: string
  area: string
  schoolPhone: string
  website: string
  students: string
  teachers: string
  licenseNumber: string
  fullName: string
  position: string
  email: string
  mobile: string
  /** A plan id from data/plans.ts. */
  plan: string
}

/** Everything the holder of a registration card may see. Nothing private. */
export type PublicStatus = {
  schoolName: string
  sentAt: string
  status: RequestStatus
  question?: string
  declineReason?: string
}

export type Contact = 'email' | 'phone'

/* ---------- Simulated limits, kept in this browser ---------- */

const storageKey = 'zema-limits-preview'

type Log = { key: string; at: number }[]

function loadLog(): Log {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? '[]') as Log
  } catch {
    return []
  }
}

export const resetPreview = () => localStorage.removeItem(storageKey)

const pause = () => new Promise((resolve) => setTimeout(resolve, 600))

/* ---------- Comparing ---------- */

/** BACKEND MUST CHECK: 0911..., +251 911... and 251-911... are the same phone. */
const phoneKey = (value: string) => value.replace(/\D/g, '').slice(-9)

const targetKey = (kind: Contact, value: string) => `${kind}:${kind === 'email' ? value.trim().toLowerCase() : phoneKey(value)}`

/* ---------- Limits ---------- */

const hour = 60 * 60 * 1000
export const resendSeconds = 60

/**
 * BACKEND MUST CHECK: limits per phone, per email and per device (and per network address).
 * Here "device" only means this browser, and clearing its storage resets everything.
 */
function limit(rules: [key: string, max: number][], window: number, what: string) {
  const now = Date.now()
  const log = loadLog().filter((entry) => now - entry.at < 24 * hour)
  let retryAt = 0
  for (const [key, max] of rules) {
    const times = log.filter((entry) => entry.key === key && now - entry.at < window).map((entry) => entry.at)
    if (times.length >= max) retryAt = Math.max(retryAt, Math.min(...times) + window)
  }
  if (retryAt) throw new RequestError(`Too many ${what}.`, { retryAt })
  try {
    localStorage.setItem(storageKey, JSON.stringify([...log, ...rules.map(([key]) => ({ key, at: now }))]))
  } catch {
    // Blocked storage. The limit is only a preview here.
  }
}

/* ---------- Codes ---------- */

// Kept in memory only, never saved. BACKEND MUST CHECK all of this on the server.
const codes = new Map<string, { code: string; sentAt: number; tries: number }>()
const confirmed = new Set<string>()
const maxTries = 5
const codeLife = 10 * 60 * 1000

export const isConfirmed = (kind: Contact, value: string) => confirmed.has(targetKey(kind, value))

function newCode(key: string) {
  const now = Date.now()
  const last = codes.get(key)?.sentAt ?? 0
  if (now - last < resendSeconds * 1000) throw new RequestError('Wait a moment before asking for another code.', { retryAt: last + resendSeconds * 1000 })
  limit([[`code:${key}`, 5], ['code:device', 15]], hour, 'codes')
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0')
  codes.set(key, { code, sentAt: now, tries: 0 })
  return code
}

function spendCode(key: string, typed: string) {
  const entry = codes.get(key)
  if (!entry?.code || Date.now() - entry.sentAt > codeLife) throw new RequestError('This code is no longer valid. Ask for a new one.')
  if (entry.tries >= maxTries) throw new RequestError('Too many wrong tries. Ask for a new code.')
  if (entry.code !== typed.trim()) {
    entry.tries += 1
    if (entry.tries >= maxTries) throw new RequestError('Too many wrong tries. Ask for a new code.')
    throw new RequestError('That code is not right. Check it and try again.')
  }
  codes.set(key, { ...entry, code: '' }) // A code works once.
}

/** Returns the code only so the preview can show it. A real backend must never return it. */
export async function sendCode(kind: Contact, value: string): Promise<string> {
  await pause()
  return newCode(targetKey(kind, value))
}

export async function confirmCode(kind: Contact, value: string, typed: string): Promise<void> {
  await pause()
  spendCode(targetKey(kind, value), typed)
  confirmed.add(targetKey(kind, value))
}

/* ---------- Sending a request ---------- */

/**
 * Returns the request's code. The server creates it, and the same `submissionId` always
 * gets the same code, so sending twice cannot make two.
 */
export async function sendRequest(answers: Answers, file: File, botField: string, submissionId: string): Promise<{ code: string; sentAt: string }> {
  // A bot that fills in the hidden field is told nothing went wrong, and nothing is saved.
  if (botField) return { code: 'ZL-XXXX-XXXX', sentAt: new Date().toISOString() }
  if (!isConfirmed('email', answers.email) || !isConfirmed('phone', answers.mobile)) {
    throw new RequestError('Confirm your email and mobile number first.')
  }
  const problem = await fileProblem(file)
  if (problem) throw new RequestError(problem)
  const plan = findPlan(answers.plan)
  if (!plan || Number(answers.students) > plan.students) throw new RequestError('Choose a plan with room for your students.')
  const day = 24 * hour
  limit([[`send:${targetKey('email', answers.email)}`, 3], [`send:${targetKey('phone', answers.mobile)}`, 3], ['send:device', 5]], day, 'requests')
  // Only the file's name is sent. The real backend uploads the file itself.
  return server('/requests', { ...answers, licenseFile: file.name, submissionId })
}

/** "I am from this school and did not send it." */
export async function sendDispute(answers: Answers): Promise<void> {
  limit([['dispute:device', 3]], 24 * hour, 'reports')
  await server('/disputes', { licenseNumber: answers.licenseNumber, email: answers.email, mobile: answers.mobile })
}

/* ---------- Checking a status ---------- */

/** The server counts wrong codes and makes the visitor wait after five. */
export const checkStatus = (code: string): Promise<PublicStatus> => server('/status', { code })

export const sendReply = (code: string, reply: string): Promise<PublicStatus> => server('/status/reply', { code, reply })

/** SIMULATED: no email is sent. BACKEND: email the code only to the address on the request, and answer the same either way. */
export const sendLostCode = async (email: string): Promise<void> => {
  await pause()
  if (!email.trim()) throw new RequestError('Enter your email.')
}
