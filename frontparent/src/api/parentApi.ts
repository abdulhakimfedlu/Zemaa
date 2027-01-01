import { sampleParent, startParent } from '../lib/currentParent'
import type { Absence, Alert, Attendance, HomeData, Me, Notification, SampleParent, Today } from '../types'
import { ApiError } from './errors'
import { server } from './server'

/*
 * Everything the pages ask for. No function takes a parent: the server knows who is asking.
 * A function that takes a child may ask for any child, and the server refuses the wrong ones.
 *
 * To see the list states, add one of these before the # in the address:
 *   ?preview=loading   ?preview=empty   ?preview=error
 */
async function read<T>(path: string, body?: unknown, whenEmpty?: (data: T) => T): Promise<T> {
  const state = new URLSearchParams(window.location.search).get('preview')
  if (state === 'loading') return new Promise<T>(() => {})
  if (state === 'error') throw new ApiError('Something went wrong. Please try again.')
  const data = await server<T>(path, body)
  return state === 'empty' && whenEmpty ? whenEmpty(data) : data
}

/** Not changed by ?preview=, so the menu always works. */
export const getMe = () => server<Me>('me')

export const getToday = () => read<Today[]>('today')

/** Absences of all children that this parent was told about. */
export const getAlerts = () => read<Alert[]>('alerts', undefined, () => [])

export const getHome = (child: string) => read<HomeData>('home', { child }, (data) => ({ ...data, marks: [], messages: [], news: [], due: [], chats: [] }))

const childAnd = (name: string, address: string) => {
  const [child, value] = address.split('|')
  return { child, [name]: value }
}

/** `address` is the child and the term: "student-1|term-1". Without a term: "student-1|". */
export const getAttendance = (address: string) => read<Attendance>('attendance', childAnd('term', address), (data) => ({ ...data, days: 0, records: [] }))

/** `address` is the child and the day: "student-1|2027-01-15". */
export const getAbsence = (address: string) => read<Absence>('absence', childAnd('date', address))

export const sendReason = (reason: { child: string; date: string; reason: string; note: string }) => server('reason/send', reason)

export const getNotifications = () => read<Notification[]>('notifications', undefined, () => [])

export const markNotificationsRead = (ids: string[]) => server('notifications/read', { ids })

/* ---------- DEMO ONLY, until there is a log in ---------- */

export const getSampleParents = () => server<SampleParent[]>('sample-parents')

export async function openSample() {
  const parent = sampleParent()
  const { token } = await server<{ token: string }>('open-sample', { parent })
  // Another one may have been chosen while this was on its way.
  if (parent === sampleParent()) startParent(token)
}
