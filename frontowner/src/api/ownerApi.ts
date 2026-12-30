import { sampleData } from '../data/sampleData'
import { notifyChange } from '../lib/changes'
import { dayOf } from '../lib/format'
import { matchReasons, pairKey, phoneKey } from '../lib/duplicates'
import { paymentStatusOn } from '../lib/payments'
import type {
  DashboardData,
  Database,
  FirstAdmin,
  JoinRequest,
  Notification,
  Payment,
  Profile,
  RequestChecks,
  RequestDetails,
  School,
  SchoolDetails,
  SchoolPageData,
  SchoolSummary,
} from '../types'
import { ApiError } from './errors'

/*
 * THE ONLY FILE TO REPLACE WHEN THE BACKEND IS READY.
 *
 * Pages call the exported functions below and know nothing about sample data.
 * Keep each function's name, arguments and result, and swap its body for a request.
 * After a successful change, call notifyChange() so every open list reloads.
 *
 * Until then, changes are kept in this browser tab only and end when it is closed.
 *
 * To see the list states, add one of these before the # in the address:
 *   ?preview=loading   ?preview=empty   ?preview=error
 */

const storageKey = 'zema-owner-preview-data-4'

function loadDatabase(): Database {
  try {
    const saved = sessionStorage.getItem(storageKey)
    if (saved) return JSON.parse(saved) as Database
  } catch {
    // Storage can be blocked or damaged. The sample data still works.
  }
  return structuredClone(sampleData)
}

const db = loadDatabase()

const pause = () => new Promise((resolve) => setTimeout(resolve, 250))
const previewState = () => new URLSearchParams(window.location.search).get('preview')

async function read<T>(work: () => T, whenEmpty?: T): Promise<T> {
  const state = previewState()
  if (state === 'loading') return new Promise<T>(() => {})
  await pause()
  if (state === 'error') throw new ApiError('The information could not be loaded. Check your connection and try again.')
  if (state === 'empty' && whenEmpty !== undefined) return whenEmpty
  return structuredClone(work())
}

async function change<T>(work: () => T): Promise<T> {
  await pause()
  const result = structuredClone(work())
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(db))
  } catch {
    // Not saved for the next refresh, but the change still shows now.
  }
  notifyChange()
  return result
}

/* ---------- Helpers ---------- */

const newId = (kind: string) => `${kind}-${crypto.randomUUID()}`
const newestFirst = (a: string, b: string) => new Date(b).getTime() - new Date(a).getTime()
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

function clean<T extends Record<string, string>>(values: T): T {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])) as T
}

function findSchool(id: string): School {
  const school = db.schools.find((item) => item.id === id)
  if (!school) throw new ApiError('This school could not be found.', { notFound: true })
  return school
}

function findRequest(id: string): JoinRequest {
  const request = db.requests.find((item) => item.id === id)
  if (!request) throw new ApiError('This request could not be found.', { notFound: true })
  return request
}

/** Latest payment first. */
const paymentsOf = (schoolId: string) =>
  db.payments.filter((payment) => payment.schoolId === schoolId).sort((a, b) => b.paidOn.localeCompare(a.paidOn))

function summary(school: School): SchoolSummary {
  const payments = paymentsOf(school.id)
  const nextDueOn = payments.map((payment) => payment.nextDueOn).sort().at(-1)
  return { ...school, lastPayment: payments[0], nextDueOn, paymentStatus: paymentStatusOn(nextDueOn) }
}

const allSchools = () => db.schools.map(summary).sort((a, b) => newestFirst(a.registeredAt, b.registeredAt))

function newCode(name: string): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const start = name.replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase().padEnd(3, 'X')
  for (;;) {
    const random = crypto.getRandomValues(new Uint8Array(4))
    const code = `${start}-${[...random].map((value) => letters[value % letters.length]).join('')}`
    if (!db.schools.some((school) => school.code === code)) return code
  }
}

function checkSchoolName(name: string, exceptId?: string) {
  if (db.schools.some((school) => school.id !== exceptId && same(school.name, name))) {
    throw new ApiError('A school with this name is already registered.', { field: 'name' })
  }
}

function addSchool(details: SchoolDetails, admin: FirstAdmin): School {
  checkSchoolName(details.name)
  if (db.schools.some((school) => same(school.adminEmail, admin.adminEmail))) {
    throw new ApiError('This email already belongs to the admin of another school.', { field: 'adminEmail' })
  }
  const school: School = {
    ...details,
    ...admin,
    id: newId('school'),
    code: newCode(details.name),
    status: 'Pending',
    adminJoined: false,
    registeredAt: new Date().toISOString(),
  }
  db.schools.push(school)
  return school
}

/** The owner's turn. While we wait for the school, there is nothing to do. */
export const needsOwner = (request: JoinRequest) => !request.combinedInto && (request.status === 'New' || request.status === 'Checking')

const senderBlock = (request: JoinRequest) =>
  db.blocked.find((item) => item.email.toLowerCase() === request.email.toLowerCase() || phoneKey(item.phone) === phoneKey(request.personPhone))

function details(request: JoinRequest): RequestDetails {
  const matches = request.combinedInto
    ? []
    : db.requests
        .filter((other) => other.id !== request.id && !other.combinedInto && !db.notDuplicates.includes(pairKey(request.id, other.id)))
        .map((other) => ({ request: other, reasons: matchReasons(request, other) }))
        .filter((match) => match.reasons.length > 0)
  return { ...request, matches, blocked: senderBlock(request) }
}

/* ---------- Dashboard ---------- */

export const getDashboard = (): Promise<DashboardData> =>
  read(
    () => {
      const schools = allSchools()
      const count = (test: (school: SchoolSummary) => boolean) => schools.filter(test).length
      return {
        totals: {
          schools: schools.length,
          active: count((school) => school.status === 'Active'),
          suspended: count((school) => school.status === 'Suspended'),
          overdue: count((school) => school.paymentStatus === 'Overdue'),
        },
        toCheck: db.requests.filter(needsOwner).sort((a, b) => newestFirst(b.sentAt, a.sentAt)).map(details),
        toCollect: schools
          .filter((school) => school.paymentStatus === 'Overdue' || school.paymentStatus === 'Due soon')
          .sort((a, b) => (a.nextDueOn ?? '').localeCompare(b.nextDueOn ?? '')),
        schools: schools.slice(0, 10),
      }
    },
    { totals: { schools: 0, active: 0, suspended: 0, overdue: 0 }, toCheck: [], toCollect: [], schools: [] },
  )

/* ---------- Schools ---------- */

export const getSchools = () => read(allSchools, [])

export const getSchool = (id: string): Promise<SchoolPageData> =>
  read(() => ({ school: summary(findSchool(id)), payments: previewState() === 'empty' ? [] : paymentsOf(id) }))

export const registerSchool = (input: SchoolDetails & FirstAdmin): Promise<School> =>
  change(() => {
    const { adminName, adminEmail, adminPhone, ...details } = clean(input)
    return addSchool(details, { adminName, adminEmail, adminPhone })
  })

export const updateSchool = (id: string, input: SchoolDetails): Promise<School> =>
  change(() => {
    const school = findSchool(id)
    const details = clean(input)
    checkSchoolName(details.name, id)
    Object.assign(school, details)
    return school
  })

export const replaceSchoolCode = (id: string): Promise<School> =>
  change(() => {
    const school = findSchool(id)
    school.code = newCode(school.name)
    return school
  })

export const suspendSchool = (id: string): Promise<School> =>
  change(() => {
    const school = findSchool(id)
    school.status = 'Suspended'
    return school
  })

export const reactivateSchool = (id: string): Promise<School> =>
  change(() => {
    const school = findSchool(id)
    school.status = school.adminJoined ? 'Active' : 'Pending'
    return school
  })

/** Cannot be undone. The join request stays, so the owner still knows the school was approved once. */
export const removeSchool = (id: string): Promise<void> =>
  change(() => {
    findSchool(id)
    db.schools = db.schools.filter((school) => school.id !== id)
    db.payments = db.payments.filter((payment) => payment.schoolId !== id)
    const request = db.requests.find((item) => item.schoolId === id)
    if (request) delete request.schoolId
  })

/* ---------- Payments ---------- */

export const recordPayment = (schoolId: string, input: Omit<Payment, 'id' | 'schoolId'>): Promise<Payment> =>
  change(() => {
    findSchool(schoolId)
    if (!(input.amount > 0)) throw new ApiError('Enter an amount above 0.', { field: 'amount' })
    if (input.paidOn > dayOf(new Date())) throw new ApiError('The payment date cannot be in the future.', { field: 'paidOn' })
    if (input.nextDueOn <= input.paidOn) throw new ApiError('The next payment must be after the payment date.', { field: 'nextDueOn' })
    const payment: Payment = { ...input, reference: input.reference.trim(), id: newId('payment'), schoolId }
    db.payments.push(payment)
    return payment
  })

/** For a payment that was recorded by mistake. */
export const deletePayment = (id: string): Promise<void> =>
  change(() => {
    db.payments = db.payments.filter((payment) => payment.id !== id)
  })

/* ---------- Join requests ---------- */

export const getRequests = () =>
  read(() => db.requests.filter((request) => !request.combinedInto).sort((a, b) => newestFirst(a.sentAt, b.sentAt)).map(details), [])

export const getRequest = (id: string) => read(() => details(findRequest(id)))

function findOpenRequest(id: string): JoinRequest {
  const request = findRequest(id)
  if (request.combinedInto) throw new ApiError('This request was combined with another one.')
  if (request.status === 'Approved' || request.status === 'Declined') throw new ApiError('This request was already answered.')
  return request
}

export const setRequestCheck = (id: string, check: keyof RequestChecks, done: boolean): Promise<JoinRequest> =>
  change(() => {
    const request = findOpenRequest(id)
    request.checks[check] = done
    if (request.status === 'New') request.status = 'Checking'
    return request
  })

export const askSchool = async (id: string, question: string): Promise<JoinRequest> => {
  const request = await change(() => {
    const open = findOpenRequest(id)
    open.messages.push({ id: newId('message'), from: 'owner', text: question.trim(), at: new Date().toISOString() })
    open.status = 'Waiting for school'
    return open
  })
  previewReply(id)
  return request
}

export const addRequestNote = (id: string, text: string): Promise<JoinRequest> =>
  change(() => {
    const request = findRequest(id)
    request.notes.push({ id: newId('note'), text: text.trim(), at: new Date().toISOString() })
    return request
  })

export const approveRequest = (id: string): Promise<JoinRequest> =>
  change(() => {
    const request = findOpenRequest(id)
    if (!Object.values(request.checks).every(Boolean)) throw new ApiError('Finish the checklist before you approve this school.')
    if (senderBlock(request)) throw new ApiError('This sender is blocked. Undo the block before you approve.')
    const { name, city, phone, email, personName, personPhone } = request
    // The request does not ask for a school type or address. The owner can add them under Edit details.
    const school = addSchool({ name, city, phone, email, type: '', address: '' }, { adminName: personName, adminEmail: email, adminPhone: personPhone })
    Object.assign(request, { status: 'Approved', decidedAt: new Date().toISOString(), schoolId: school.id })
    return request
  })

/** The school sees the reason. */
export const declineRequest = (id: string, reason: string): Promise<JoinRequest> =>
  change(() => {
    const request = findOpenRequest(id)
    Object.assign(request, { status: 'Declined', decidedAt: new Date().toISOString(), declineReason: reason.trim() })
    return request
  })

/* ---------- Duplicates and blocked senders ---------- */

/** Keeps the approved request, else one that is not declined, else the oldest. */
export const combineRequests = (firstId: string, secondId: string): Promise<void> =>
  change(() => {
    const rank = (request: JoinRequest) => (request.status === 'Approved' ? 0 : request.status === 'Declined' ? 2 : 1)
    const [kept, other] = [findRequest(firstId), findRequest(secondId)].sort((a, b) => rank(a) - rank(b) || newestFirst(b.sentAt, a.sentAt))
    if (kept.id === other.id || kept.combinedInto || other.combinedInto) throw new ApiError('These requests were already combined.')
    if (other.status === 'Approved') throw new ApiError('Both requests are approved. Remove one of the schools instead.')
    kept.messages.push(...other.messages.splice(0))
    kept.messages.sort((a, b) => a.at.localeCompare(b.at))
    kept.notes.push(...other.notes.splice(0))
    kept.disputes = [...(kept.disputes ?? []), ...(other.disputes ?? [])]
    other.disputes = []
    other.combinedInto = kept.id
  })

export const keepBoth = (firstId: string, secondId: string): Promise<void> =>
  change(() => {
    db.notDuplicates.push(pairKey(findRequest(firstId).id, findRequest(secondId).id))
  })

/* BACKEND MUST CHECK: refuse new requests and codes from a blocked email or phone. The home page cannot. */
export const blockSender = (requestId: string, reason: string): Promise<void> =>
  change(() => {
    const { email, personPhone } = findRequest(requestId)
    db.blocked.push({ id: newId('block'), email, phone: personPhone, reason: reason.trim(), at: new Date().toISOString() })
  })

export const unblockSender = (blockId: string): Promise<void> =>
  change(() => {
    db.blocked = db.blocked.filter((item) => item.id !== blockId)
  })

/*
 * PREVIEW ONLY: DELETE WHEN THE BACKEND IS READY.
 * No school can answer yet, so a sample reply arrives 8 seconds after each question.
 */
function previewReply(id: string) {
  setTimeout(() => {
    const request = db.requests.find((item) => item.id === id)
    if (request?.status !== 'Waiting for school') return
    void change(() => {
      request.messages.push({ id: newId('message'), from: 'school', text: 'Sample reply: thank you for your question. Everything on our license is up to date.', at: new Date().toISOString() })
      request.status = 'Checking'
    })
  }, 8000)
}

// A refresh stops the timer above, so start it again for questions asked in this preview.
for (const request of db.requests) {
  const last = request.messages.at(-1)
  if (request.status === 'Waiting for school' && last && !last.id.startsWith('sample-')) previewReply(request.id)
}

/* ---------- Notifications ---------- */

function allNotifications(): Notification[] {
  return db.requests
    .filter((request) => !request.combinedInto)
    .flatMap((request) => [
      { id: request.id, requestId: request.id, text: `${request.name} asked to join`, at: request.sentAt },
      ...(request.disputes ?? []).map((dispute) => ({ id: dispute.id, requestId: request.id, text: `${request.name}: someone says they did not send this request`, at: dispute.at })),
      ...request.messages
        .filter((message) => message.from === 'school')
        .map((message) => ({ id: message.id, requestId: request.id, text: `${request.name} replied to your question`, at: message.at })),
    ])
    .map((item) => ({ ...item, read: db.readNotificationIds.includes(item.id) }))
    .sort((a, b) => newestFirst(a.at, b.at))
}

export const getNotifications = () => read(allNotifications, [])

/** Opening a request marks everything about it as read. */
export async function markNotificationsRead(requestId: string): Promise<void> {
  const unread = allNotifications().filter((item) => item.requestId === requestId && !item.read)
  if (unread.length === 0) return
  await change(() => {
    db.readNotificationIds.push(...unread.map((item) => item.id))
  })
}

/* ---------- Owner account ---------- */

export const getProfile = () => read(() => db.profile)

export const updateProfile = (input: Profile): Promise<Profile> =>
  change(() => {
    db.profile = clean(input)
    return db.profile
  })

/*
 * NOT SECURE: PREVIEW ONLY.
 * Nothing below checks a password. Any email and password can log in, and anyone can
 * skip the login by editing the browser's storage. The backend must check the password,
 * create the session, and refuse every request that has no valid owner session.
 * Passwords are never stored or written anywhere in this preview.
 */
export async function logIn(email: string, password: string): Promise<void> {
  await pause()
  if (!email || !password) throw new ApiError('Enter your email and password.')
}

export async function requestPasswordReset(email: string): Promise<void> {
  await pause()
  if (!email) throw new ApiError('Enter your email.', { field: 'email' })
}

export const changePassword = (currentPassword: string, newPassword: string): Promise<void> =>
  change(() => {
    if (!currentPassword || !newPassword) throw new ApiError('Fill in every password field.')
  })
