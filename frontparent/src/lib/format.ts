const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' })
const dateWithYear = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' })

/** Reads a plain day such as 2026-12-30 as local time, so it never shows as the day before. */
const toDate = (value: string) => new Date(value.length === 10 ? `${value}T00:00:00` : value)

const daysFromToday = (value: Date) => Math.round((new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime() - new Date().setHours(0, 0, 0, 0)) / 86_400_000)

/** "Today", "Yesterday" or "28 December". */
export function formatDate(value: string) {
  const day = toDate(value)
  const days = daysFromToday(day)
  if (days === 0) return 'Today'
  if (days === -1) return 'Yesterday'
  return (day.getFullYear() === new Date().getFullYear() ? date : dateWithYear).format(day)
}

/** "For today", "For tomorrow", "For Monday" or "For 14 January". */
export function formatDue(value: string) {
  const day = toDate(value)
  const days = daysFromToday(day)
  if (days === 0) return 'For today'
  if (days === 1) return 'For tomorrow'
  return `For ${days > 1 && days < 7 ? weekday.format(day) : date.format(day)}`
}

const weekdayAndDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
const monthAndYear = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })

/** False for a day in the address that does not exist. */
export const isDay = (value: string) => /^\d{4}-\d\d-\d\d$/.test(value) && !Number.isNaN(toDate(value).getTime())

/** "Monday 14 December". */
export const formatDay = (value: string) => weekdayAndDate.format(toDate(value))

/** "December 2026", from 2026-12. */
export const formatMonth = (month: string) => monthAndYear.format(toDate(`${month}-01`))

/** Day 3 of 2026-12 is 2026-12-03. */
export const dayIn = (month: string, day: number) => `${month}-${String(day).padStart(2, '0')}`

export const isToday = (value: string) => daysFromToday(toDate(value)) === 0

export const firstName = (name: string) => name.split(' ')[0]
