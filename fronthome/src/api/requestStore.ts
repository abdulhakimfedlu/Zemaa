/*
 * PREVIEW ONLY: DELETE WHEN THE BACKEND IS READY.
 * Keeps registration requests in this browser, so the whole form works without a server.
 * Clearing the browser's storage forgets them, and nobody else can see them.
 */
import { sampleRequests } from '../data/sampleRequests'
import { RequestError } from './requestError'
import type { Answers, PublicStatus, RequestStatus } from './requestApi'

type Saved = {
  code: string
  submissionId: string
  sentAt: string
  status: RequestStatus
  schoolName: string
  /** Only to notice a second request from the same school. */
  licenseNumber: string
  mobile: string
  /** The file itself is never kept. */
  licenseFile: string
  question?: string
  declineReason?: string
  reply?: string
}

type Store = { requests: Saved[]; wrong: { count: number; since: number; lockedUntil: number } }

const storageKey = 'zema-requests-preview'
const nothingWrong = { count: 0, since: 0, lockedUntil: 0 }

function load(): Store {
  const samples: Saved[] = sampleRequests.map((request) => ({ ...request, submissionId: '', licenseNumber: '', mobile: '', licenseFile: '' }))
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Store | null
    if (saved) return { ...saved, requests: [...saved.requests, ...samples.filter((sample) => !saved.requests.some(({ code }) => code === sample.code))] }
  } catch {
    // Damaged or blocked storage. Start again with the samples.
  }
  return { requests: samples, wrong: nothingWrong }
}

function save(store: Store) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(store))
  } catch {
    throw new RequestError('This browser does not allow saving. Turn on site data and try again.')
  }
}

/* ---------- Codes ---------- */

// No 0, O, 1, I or L, which look alike.
const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

/** Random, never counted up, and never used twice. */
function newCode(used: Saved[]): string {
  // Numbers of 248 and above would make the first letters a little more likely.
  const letter = (): string => {
    const [number] = crypto.getRandomValues(new Uint8Array(1))
    return number < 248 ? alphabet[number % alphabet.length] : letter()
  }
  const part = () => Array.from({ length: 4 }, letter).join('')
  const code = `ZL-${part()}-${part()}`
  return used.some((request) => request.code === code) ? newCode(used) : code
}

/** Accepts small letters, spaces and a missing dash. */
function readCode(typed: string) {
  const plain = typed.toUpperCase().replace(/[\s\p{Dash}]/gu, '')
  return plain.length === 10 && plain.startsWith('ZL') ? `ZL-${plain.slice(2, 6)}-${plain.slice(6)}` : ''
}

const maxWrong = 5
const waitMs = 10 * 60 * 1000

/** Five wrong codes mean a 10 minute wait. BACKEND: count them per network address. */
function findByCode(store: Store, typed: string): Saved {
  const now = Date.now()
  const tooMany = (retryAt: number) => new RequestError('Too many wrong tries. Wait 10 minutes and try again.', { status: 429, retryAt })
  if (store.wrong.lockedUntil > now) throw tooMany(store.wrong.lockedUntil)

  const code = readCode(typed)
  const found = store.requests.find((request) => request.code === code)
  if (found) return found

  const fresh = store.wrong.lockedUntil > 0 || now - store.wrong.since >= waitMs
  const count = fresh ? 1 : store.wrong.count + 1
  const lockedUntil = count >= maxWrong ? now + waitMs : 0
  store.wrong = { count, since: fresh ? now : store.wrong.since, lockedUntil }
  save(store)
  if (lockedUntil) throw tooMany(lockedUntil)
  throw new RequestError('We could not find this code. Check it and try again.', { status: 404 })
}

/** Everything a holder of the card may see, and nothing else. */
function publicStatus({ schoolName, sentAt, status, question, declineReason }: Saved): PublicStatus {
  return {
    schoolName,
    sentAt,
    status,
    question: status === 'Question for you' ? question : undefined,
    declineReason: status === 'Declined' ? declineReason : undefined,
  }
}

/* ---------- What the form and "Check status" use ---------- */

const licenseKey = (value: string) => value.toLowerCase().replace(/[\s\p{Dash}]/gu, '')
const phoneKey = (value: string) => value.replace(/\D/g, '').slice(-9)

export function saveRequest(answers: Answers, licenseFile: string, submissionId: string): { code: string; sentAt: string } {
  const store = load()
  // The same form sent twice gets the same code.
  const sent = store.requests.find((request) => request.submissionId && request.submissionId === submissionId)
  if (sent) return { code: sent.code, sentAt: sent.sentAt }

  const same = store.requests.some(
    (request) =>
      request.submissionId &&
      request.status !== 'Declined' &&
      (licenseKey(request.licenseNumber) === licenseKey(answers.licenseNumber) || phoneKey(request.mobile) === phoneKey(answers.mobile)),
  )
  if (same) throw new RequestError('This school may already have a request. Check its status or contact us.', { status: 409 })

  const request: Saved = {
    code: newCode(store.requests),
    submissionId,
    sentAt: new Date().toISOString(),
    status: 'Received',
    schoolName: answers.schoolName.trim(),
    licenseNumber: answers.licenseNumber.trim(),
    mobile: answers.mobile.trim(),
    licenseFile,
  }
  store.requests.push(request)
  save(store)
  return { code: request.code, sentAt: request.sentAt }
}

export const findStatus = (code: string) => publicStatus(findByCode(load(), code))

export function saveReply(code: string, reply: string): PublicStatus {
  const store = load()
  const request = findByCode(store, code)
  if (!reply.trim()) throw new RequestError('Write your reply first.')
  if (request.status !== 'Question for you') throw new RequestError('There is no question to answer now.')
  Object.assign(request, { reply: reply.trim(), status: 'Checking' })
  save(store)
  return publicStatus(request)
}
