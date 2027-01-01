import { ApiError } from '../api/errors'
import { changeNow, peek } from '../api/store'
import { cardPassword } from '../data/demo'
import type { Student } from '../types'

/** The name on the login card: HS-0001 logs in as hs0001. */
export const usernameOf = (student: Pick<Student, 'studentNumber'>) => student.studentNumber.toLowerCase().replace(/[^a-z0-9]/g, '')

const toHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

async function hashOf(password: string, salt: string) {
  // Browsers offer this only on localhost and https.
  if (!crypto.subtle) throw new ApiError('Passwords need localhost or https in this demo.')
  const text = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', text.encode(password), 'PBKDF2', false, ['deriveBits'])
  return toHex(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: text.encode(salt), iterations: 200_000 }, key, 256)))
}

export const hasOwnPassword = (studentId: string) => peek((db) => studentId in db.studentAccounts)

export async function isPassword(studentId: string, password: string) {
  const account = peek((db) => db.studentAccounts[studentId])
  return account ? (await hashOf(password, account.salt)) === account.hash : password === cardPassword
}

export async function savePassword(studentId: string, password: unknown) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 200) throw new ApiError('Use at least 8 letters or numbers.', { field: 'newPassword' })
  if (password === cardPassword || (await isPassword(studentId, password))) throw new ApiError('Choose a new password, not the one you have now.', { field: 'newPassword' })
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  const hash = await hashOf(password, salt)
  changeNow((db) => void (db.studentAccounts[studentId] = { salt, hash }))
}

/* ---------- Who is logged in ---------- */

const key = 'zema-student-sessions'
/** Without use, a log in ends after this time. */
const maxIdle = 30 * 60 * 1000

/** `open` is a sample student who came in without a password. */
type Sessions = Record<string, { studentId: string; usedAt: number; open?: boolean }>

function load(): Sessions {
  try {
    const all = JSON.parse(localStorage.getItem(key) ?? '{}') as Sessions
    return Object.fromEntries(Object.entries(all).filter(([, session]) => Date.now() - session.usedAt < maxIdle))
  } catch {
    return {}
  }
}

const save = (sessions: Sessions) => localStorage.setItem(key, JSON.stringify(sessions))

export function startSession(studentId: string, open = false) {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)))
  save({ ...load(), [token]: { studentId, usedAt: Date.now(), open } })
  return token
}

export const studentOf = (token: string): string | undefined => load()[token]?.studentId

export const isOpenSession = (token: string) => !!load()[token]?.open

/** Called only when the student touches the page, not when it reloads by itself. */
export function keepSession(token: string) {
  const sessions = load()
  if (sessions[token]) save({ ...sessions, [token]: { ...sessions[token], usedAt: Date.now() } })
}

export const endSession = (token: string) => save(Object.fromEntries(Object.entries(load()).filter(([id]) => id !== token)))

/** After a new password, other phones must log in again. */
export const endOtherSessions = (studentId: string, token: string) => save(Object.fromEntries(Object.entries(load()).filter(([id, session]) => id === token || session.studentId !== studentId)))
