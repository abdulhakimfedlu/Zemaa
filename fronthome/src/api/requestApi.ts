import { fileProblem } from '../lib/checks'

/*
 * PREVIEW BACKEND: REPLACE THIS FILE WHEN THE REAL BACKEND EXISTS.
 *
 * Nothing here is secure. It all runs in the visitor's browser, so anyone can read it,
 * change the saved data or skip it. No email or SMS is sent and no file is uploaded.
 *
 * WHAT THE BACKEND MUST DO
 *  1. Send the codes by email and SMS, and the emails in data/emails.ts.
 *  2. Check codes: 6 digits, 10 minutes, 5 wrong tries, one use.
 *  3. Return a request only to someone who has confirmed its email (a session cookie).
 *  4. Keep requests and files itself. Here they sit in the browser only to stand in for it.
 * Every line marked BACKEND MUST CHECK is a rule it has to repeat:
 * codes, license number, phone, limits, file type and size, and the bot field.
 */

export type RequestStatus = 'Received' | 'Checking' | 'Question for you' | 'Approved' | 'Paid' | 'Declined' | 'Cancelled'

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
  /** When each status began. */
  history: { status: RequestStatus; at: string }[]
  licenseFile: string
  question?: string
  reply?: string
  replyFile?: string
  declineReason?: string
  /** In Birr, set when approved. */
  amount?: number
  accountReady?: boolean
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

const storageKey = 'zema-requests-preview-2'

/** A path through the statuses, one day apart, so the timeline has dates. */
const paths: Record<RequestStatus, RequestStatus[]> = {
  Received: ['Received'],
  Checking: ['Received', 'Checking'],
  'Question for you': ['Received', 'Checking', 'Question for you'],
  Approved: ['Received', 'Checking', 'Approved'],
  Paid: ['Received', 'Checking', 'Approved', 'Paid'],
  Declined: ['Received', 'Checking', 'Declined'],
  Cancelled: ['Received', 'Cancelled'],
}

function sample(n: number, status: RequestStatus, email: string, schoolName: string, more: Partial<SchoolRequest> = {}): SchoolRequest {
  return {
    number: `ZL-SAMPLE${n}`, status, schoolName, email,
    history: paths[status].map((step, i) => ({ status: step, at: `2026-12-${20 + i}T09:00:00` })),
    schoolType: 'Private', levels: ['Secondary'], city: 'Adama', area: 'Sample area', schoolPhone: `+251 900 000 3${n}0`,
    website: '', students: '400', teachers: '25', licenseNumber: `SAMPLE-00${n}`, fullName: 'Sample Person', position: 'Director',
    mobile: `+251 900 000 4${n}0`, licenseFile: 'sample-license.pdf',
    ...more,
  }
}

/* One email per status, and one email with two requests. */
const samples: SchoolRequest[] = [
  sample(1, 'Received', 'received@school.example', 'Sample Hill School'),
  sample(2, 'Checking', 'checking@school.example', 'Sample Lake School'),
  sample(3, 'Question for you', 'question@school.example', 'Sample Field School', { question: 'Your license shows another area. Has the school moved?' }),
  sample(4, 'Approved', 'approved@school.example', 'Sample Garden School', { amount: 2500 }),
  sample(5, 'Declined', 'declined@school.example', 'Sample Park School', { declineReason: 'The license file is out of date. Send the current one.' }),
  sample(6, 'Paid', 'paid@school.example', 'Sample River School', { amount: 2500 }),
  sample(7, 'Checking', 'two@school.example', 'Sample North Campus'),
  sample(8, 'Approved', 'two@school.example', 'Sample South Campus', { amount: 6000, students: '900' }),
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
      request.status !== 'Cancelled' &&
      (licenseKey(request.licenseNumber) === licenseKey(answers.licenseNumber) || phoneKey(request.mobile) === phoneKey(answers.mobile)),
  )
  if (exists) throw new RequestError('This school may already have a request. Check its status or contact us.', { duplicate: true })

  store.requests.push({ ...answers, number, status: 'Received', history: [{ status: 'Received', at: new Date().toISOString() }], licenseFile: file.name })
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

/*
 * Who has confirmed an email in this tab. Only request numbers are kept, for 30 minutes.
 * BACKEND: use a secure, http-only session cookie instead.
 */
const sessionKey = 'zema-session'
const sessionLife = 30 * 60 * 1000

function sessionNumbers(): string[] {
  try {
    const session = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null') as { numbers: string[]; until: number } | null
    return session && session.until > Date.now() ? session.numbers : []
  } catch {
    return []
  }
}

export const endSession = () => sessionStorage.removeItem(sessionKey)

/**
 * BACKEND: if the email has a request, send it a code. Answer the same way either way,
 * so strangers cannot find out who applied. The code comes back only for the preview,
 * and for every email, so the screen looks the same.
 */
export async function sendStatusCode(email: string): Promise<string> {
  await pause()
  return newCode(`status:${targetKey('email', email)}`)
}

/** BACKEND: check the code, then return every request of that email. */
export async function openRequests(email: string, typed: string): Promise<SchoolRequest[]> {
  await pause()
  spendCode(`status:${targetKey('email', email)}`, typed)
  const own = fresh().requests.filter((request) => targetKey('email', request.email) === targetKey('email', email))
  sessionStorage.setItem(sessionKey, JSON.stringify({ numbers: own.map((request) => request.number), until: Date.now() + sessionLife }))
  return structuredClone(own)
}

/** The requests already confirmed in this tab. */
export async function myRequests(): Promise<SchoolRequest[]> {
  const numbers = sessionNumbers()
  return structuredClone(fresh().requests.filter((request) => numbers.includes(request.number)))
}

/** BACKEND: answer only yes or no, with no detail of the request. */
export async function isRequestOpen(number: string): Promise<boolean> {
  const request = fresh().requests.find((item) => item.number === number)
  return !!request && !['Paid', 'Declined', 'Cancelled'].includes(request.status)
}

/** BACKEND MUST CHECK: the sender has confirmed the email of this request. */
function change(number: string, allowed: RequestStatus[], work: (request: SchoolRequest) => void): SchoolRequest {
  const request = fresh().requests.find((item) => item.number === number)
  if (!request || !sessionNumbers().includes(number)) throw new RequestError('Please confirm your email again.')
  if (!allowed.includes(request.status)) throw new RequestError('This request has changed. Reload the page.')
  work(request)
  save()
  return structuredClone(request)
}

function setStatus(request: SchoolRequest, status: RequestStatus) {
  request.status = status
  request.history.push({ status, at: new Date().toISOString() })
}

export async function sendReply(number: string, reply: string, file: File | null): Promise<SchoolRequest> {
  await pause()
  // BACKEND MUST CHECK: the file type and size again.
  const problem = file ? await fileProblem(file) : undefined
  if (problem) throw new RequestError(problem)
  return change(number, ['Question for you'], (request) => {
    request.reply = reply.trim()
    request.replyFile = file?.name
    setStatus(request, 'Checking')
  })
}

export async function cancelRequest(number: string): Promise<SchoolRequest> {
  await pause()
  return change(number, ['Received', 'Checking', 'Question for you', 'Approved'], (request) => setStatus(request, 'Cancelled'))
}

/**
 * PREVIEW ONLY: no money moves.
 * BACKEND: create a Chapa checkout for the amount, and mark the request Paid only after
 * Chapa's signed webhook has been checked. Never because the browser says so.
 */
export async function pretendPayment(number: string): Promise<SchoolRequest> {
  await pause()
  return change(number, ['Approved'], (request) => setStatus(request, 'Paid'))
}

export async function markAccountSetUp(number: string): Promise<void> {
  change(number, ['Paid'], (request) => {
    request.accountReady = true
  })
}

/** PREVIEW ONLY: the owner area is not connected, so this moves your request along. */
export async function previewStatus(number: string, status: RequestStatus): Promise<SchoolRequest> {
  const all: RequestStatus[] = ['Received', 'Checking', 'Question for you', 'Approved', 'Paid', 'Declined', 'Cancelled']
  return change(number, all, (request) => {
    request.history = paths[status].map((step) => ({ status: step, at: new Date().toISOString() }))
    request.status = status
    request.question = 'Your license shows another area. Has the school moved?'
    request.declineReason = 'The license file is out of date. Send the current one.'
    request.amount = Number(request.students) > 500 ? 6000 : 2500
  })
}
