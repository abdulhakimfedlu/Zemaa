import { notifyChange } from '../lib/changes'
import { sampleLogin } from '../data/link'
import { endLogin, startLogin } from '../lib/session'
import type { Attendance, Grades, HomeData, Me, Message, Notification, SubjectGrades } from '../types'
import { ApiError } from './errors'
import { server } from './server'

/*
 * Everything the pages ask for. No function takes a student: the server knows who is logged in.
 *
 * To see the list states, add one of these before the # in the address:
 *   ?preview=loading   ?preview=empty   ?preview=error
 */
async function read<T>(path: string, whenEmpty?: (data: T) => T, body?: unknown): Promise<T> {
  const state = new URLSearchParams(window.location.search).get('preview')
  if (state === 'loading') return new Promise<T>(() => {})
  if (state === 'error') throw new ApiError('Something went wrong. Please try again.')
  const data = await server<T>(path, body)
  return state === 'empty' && whenEmpty ? whenEmpty(data) : data
}

/* ---------- Log in and account ---------- */

export async function logIn(username: string, password: string) {
  const { token } = await server<{ token: string }>('login', { username, password })
  startLogin(token)
}

/** DEMO ONLY: opens the sample student without a password. */
export async function openSample() {
  const { token } = await server<{ token: string }>('open-sample', { username: sampleLogin.username })
  startLogin(token)
}

/** The screen closes at once, also without internet. */
export function logOut(note?: string) {
  server('logout').catch(() => {})
  endLogin(note)
}

/** Tells the server that someone is using the page. */
export const touch = () => void server('touch').catch(() => {})

export async function saveFirstPassword(newPassword: string) {
  await server('first-password', { newPassword })
  notifyChange()
}

export const changePassword = (password: string, newPassword: string) => server('password', { password, newPassword })

/** Not changed by ?preview=, so the log in and the menu always work. */
export const getMe = () => server<Me>('me')

/* ---------- Pages ---------- */

export const getHome = () => read<HomeData>('home', (data) => ({ ...data, unread: [], due: [], marks: [], news: [] }))

/** `term` is empty for the term of now. */
export const getGrades = (term: string) => read<Grades>('grades', (data) => ({ ...data, subjects: [] }), { term })

const termAndSubject = (address: string) => {
  const [term, subject] = address.split('/')
  return { term, subject }
}

/** `address` is the term and the subject, such as term-1/mathematics-9a. */
export const getSubject = (address: string) => read<SubjectGrades>('subject', (data) => ({ ...data, result: { total: '0', outOf: 0, final: false }, parts: [] }), termAndSubject(address))

/** Small things that may fail quietly: they are tried again when the page opens again. */
const quietly = (path: string, body: unknown) => void server(path, body).catch(() => {})

export const markSubjectSeen = (address: string) => quietly('subject/seen', termAndSubject(address))

/** `term` is empty for the term of now. */
export const getAttendance = (term: string) => read<Attendance>('attendance', (data) => ({ ...data, days: 0, records: [] }), { term })

export const getMessages = () => read<Message[]>('messages', () => [])

/** Marks the message as read. The teacher then sees one more in "Seen by". */
export const openMessage = (id: string) => quietly('messages/open', { id })

export const tickDone = (id: string, done: boolean) => server('messages/done', { id, done })

export const getNotifications = () => read<Notification[]>('notifications', () => [])

export const markNotificationsRead = (ids: string[]) => server('notifications/read', { ids })
