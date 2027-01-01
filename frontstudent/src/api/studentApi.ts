import { notifyChange } from '../lib/changes'
import { endLogin, startLogin } from '../lib/session'
import type { HomeData, Me, Notification } from '../types'
import { ApiError } from './errors'
import { server } from './server'

/*
 * Everything the pages ask for. No function takes a student: the server knows who is logged in.
 *
 * To see the list states, add one of these before the # in the address:
 *   ?preview=loading   ?preview=empty   ?preview=error
 */
async function read<T>(path: string, whenEmpty?: (data: T) => T): Promise<T> {
  const state = new URLSearchParams(window.location.search).get('preview')
  if (state === 'loading') return new Promise<T>(() => {})
  if (state === 'error') throw new ApiError('Something went wrong. Please try again.')
  const data = await server<T>(path)
  return state === 'empty' && whenEmpty ? whenEmpty(data) : data
}

/* ---------- Log in and account ---------- */

export async function logIn(username: string, password: string) {
  const { token } = await server<{ token: string }>('login', { username, password })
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

export const getHome = () => read<HomeData>('home', (data) => ({ ...data, unread: [], due: [], marks: [], announcement: undefined }))

export const getNotifications = () => read<Notification[]>('notifications', () => [])

export const markNotificationsRead = (ids: string[]) => server('notifications/read', { ids })
