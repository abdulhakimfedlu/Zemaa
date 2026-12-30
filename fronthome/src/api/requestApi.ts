import { contactEmail } from '../data/register'
import { fileProblem } from '../lib/checks'

/*
 * PREVIEW BACKEND: REPLACE THIS FILE WHEN THE REAL BACKEND EXISTS.
 *
 * Nothing here is secure. It all runs in the visitor's browser, so anyone can read it,
 * change the saved data or skip it. No email or SMS is sent and no file is uploaded.
 *
 * Every line marked BACKEND MUST CHECK is a rule the server has to repeat:
 * codes, license number, phone, limits, file type and size, and the bot field.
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
}

export type SchoolRequest = Answers & {
  number: string
  status: RequestStatus
  sentAt: string
  licenseFile: string
  question?: string
  reply?: string
  declineReason?: string
}

export type Contact = 'email' | 'phone'

export class RequestError extends Error {
  /** When the visitor may try again. */
  retryAt?: number
  duplicate?: boolean
  constructor(message: string, more: { retryAt?: number; duplicate?: boolean } = {}) {
    super(message)
    this.retryAt = more.retryAt
    this.duplicate = more.duplicate
  }
}

/* ---------- Saved sample data ---------- */

type Store = {
  requests: SchoolRequest[]
  disputes: { at: string; licenseNumber: string; email: string; mobile: string }[]
  /** One line per code or request, for the limits. */
  log: { key: string; at: number }[]
}

const storageKey = 'zema-requests-preview'

function sample(number: string, status: RequestStatus, schoolName: string, n: number, more: Partial<SchoolRequest> = {}): SchoolRequest {
  return {
    number, status, schoolName,
    schoolType: 'Private', levels: ['Secondary'], city: 'Adama', area: 'Sample area', schoolPhone: `+251 900 000 3${n}0`,
    website: '', students: '400', teachers: '25', licenseNumber: `SAMPLE-00${n}`, fullName: 'Sample Person', position: 'Director',
    email: `office${n}@school.example`, mobile: `+251 900 000 4${n}0`, licenseFile: 'sample-license.pdf', sentAt: '2026-12-20T09:00:00',
    ...more,
  }
}

const samples: SchoolRequest[] = [
  sample('ZL-SAMPLE1', 'Received', 'Sample Hill School', 1),
  sample('ZL-SAMPLE2', 'Checking', 'Sample Lake School', 2),
  sample('ZL-SAMPLE3', 'Question for you', 'Sample Field School', 3, { question: 'Your license shows another area. Has the school moved?' }),
  sample('ZL-SAMPLE4', 'Approved', 'Sample Garden School', 4),
  sample('ZL-SAMPLE5', 'Declined', 'Sample Park School', 5, { declineReason: 'The license file is out of date. Send the current one.' }),
]

function load(): Store {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) return JSON.parse(saved) as Store
  } catch {
    // Blocked or damaged storage. Start again from the samples.
  }
  return { requests: structuredClone(samples), disputes: [], log: [] }
}

let store = load()

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(store))
  } catch {
    // Kept until the page is closed.
  }
}

/** Reads again first, so another open tab's requests are seen. */
function fresh() {
  store = load()
  return store
}

export function resetPreview() {
  localStorage.removeItem(storageKey)
  store = load()
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 600))

/* ---------- Comparing ---------- */

/** BACKEND MUST CHECK: license numbers are compared without spaces, dashes or capitals. */
export const licenseKey = (value: string) => value.toLowerCase().replace(/[\s\p{Dash}]/gu, '')

/** BACKEND MUST CHECK: 0911..., +251 911... and 251-911... are the same phone. */
export const phoneKey = (value: string) => value.replace(/\D/g, '').slice(-9)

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
  const log = fresh().log.filter((entry) => now - entry.at < 24 * hour)
  let retryAt = 0
  for (const [key, max] of rules) {
    const times = log.filter((entry) => entry.key === key && now - entry.at < window).map((entry) => entry.at)
    if (times.length >= max) retryAt = Math.max(retryAt, Math.min(...times) + window)
  }
  if (retryAt) throw new RequestError(`Too many ${what}.`, { retryAt })
  store.log = [...log, ...rules.map(([key]) => ({ key, at: now }))]
  save()
}

/* ---------- Codes ---------- */

// Kept in memory only, never saved. BACKEND MUST CHECK all of this on the server.
const codes = new Map<string, { code: string; sentAt: number; tries: number }>()
const confirmed = new Set<string>()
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
  if (!entry || Date.now() - entry.sentAt > codeLife) throw new RequestError('This code is no longer valid. Ask for a new one.')
  if (entry.tries >= 5) throw new RequestError('Too many wrong tries. Ask for a new code.')
  if (entry.code !== typed.trim()) {
    entry.tries += 1
    throw new RequestError('That code is not right. Check it and try again.')
  }
  entry.tries = 5 // A code works once.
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

function needConfirmed(answers: Answers) {
  // BACKEND MUST CHECK: both codes were confirmed for exactly this email and phone.
  if (!isConfirmed('email', answers.email) || !isConfirmed('phone', answers.mobile)) {
    throw new RequestError('Confirm your email and mobile number again in step 3.')
  }
}

export async function sendRequest(answers: Answers, file: File, botField: string): Promise<string> {
  await pause()
  const number = `ZL-${crypto.randomUUID().replaceAll('-', '').slice(0, 7).toUpperCase()}`
  // BACKEND MUST CHECK: only bots fill in the hidden field. Answer as usual, save nothing.
  if (botField) return number

  needConfirmed(answers)
  // BACKEND MUST CHECK: real file type from its contents, size, and a virus scan.
  const problem = await fileProblem(file)
  if (problem) throw new RequestError(problem)
  limit(
    [[`send:${targetKey('email', answers.email)}`, 3], [`send:${targetKey('phone', answers.mobile)}`, 3], ['send:device', 5]],
    24 * hour,
    'requests',
  )

  // BACKEND MUST CHECK, in one database step so two requests cannot both get through:
  // one request per license number and per confirmed phone, unless it was declined.
  const exists = fresh().requests.some(
    (request) =>
      request.status !== 'Declined' &&
      (licenseKey(request.licenseNumber) === licenseKey(answers.licenseNumber) || phoneKey(request.mobile) === phoneKey(answers.mobile)),
  )
  if (exists) throw new RequestError('This school may already have a request. Check its status or contact us.', { duplicate: true })

  store.requests.push({ ...answers, number, status: 'Received', sentAt: new Date().toISOString(), licenseFile: file.name })
  save()
  return number
}

/** "I am from this school and did not send it". Tells the owner. The first request is never changed. */
export async function sendDispute(answers: Answers): Promise<void> {
  await pause()
  needConfirmed(answers)
  limit([[`dispute:${targetKey('phone', answers.mobile)}`, 2], ['dispute:device', 3]], 24 * hour, 'reports')
  fresh().disputes.push({ at: new Date().toISOString(), licenseNumber: answers.licenseNumber, email: answers.email, mobile: answers.mobile })
  save()
}

/* ---------- Checking a request ---------- */

const find = (number: string) => fresh().requests.find((request) => request.number === number.trim().toUpperCase())
const opened = new Set<string>()

/**
 * The answer is the same whether or not the number exists, so numbers cannot be tested.
 * The code comes back only for the preview, and only for a real number.
 */
export async function sendStatusCode(number: string): Promise<string | undefined> {
  await pause()
  const code = newCode(`status:${number.trim().toUpperCase()}`)
  return find(number) ? code : undefined
}

export async function openRequest(number: string, typed: string): Promise<SchoolRequest> {
  await pause()
  const request = find(number)
  // BACKEND MUST CHECK: the code, before sending any detail of the request.
  spendCode(`status:${number.trim().toUpperCase()}`, typed)
  if (!request) throw new RequestError(`We could not open this request. Check the number or write to ${contactEmail}.`)
  opened.add(request.number)
  return structuredClone(request)
}

export async function sendReply(number: string, reply: string): Promise<SchoolRequest> {
  await pause()
  const request = find(number)
  // BACKEND MUST CHECK: the sender has opened this request with its code.
  if (!request || !opened.has(request.number)) throw new RequestError('Open your request again.')
  Object.assign(request, { reply: reply.trim(), status: 'Checking' })
  save()
  return structuredClone(request)
}
