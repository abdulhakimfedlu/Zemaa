const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' })
const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

/** Reads a plain day such as 2026-12-30 as local time, so it never shows as the day before. */
const toDate = (value: string) => new Date(value.length === 10 ? `${value}T00:00:00` : value)

export const formatDate = (value: string) => dateFormat.format(toDate(value))

/** "1 January". */
export const formatDay = (value: string) => dayFormat.format(toDate(value))

/** The time today, and the date with the time on another day. */
export const formatTime = (value: string) => {
  const date = toDate(value)
  const time = timeFormat.format(date)
  return dayOf(date) === today() ? time : `${dateFormat.format(date)}, ${time}`
}

/** "1 student", "3 students". */
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export const firstName = (name: string) => name.split(' ')[0]

export const fileSize = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`)

/* ---------- Days ---------- */

/** The local calendar day as 2026-12-30. */
export const dayOf = (date: Date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')

export const today = () => dayOf(new Date())

export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/** Monday to Friday. */
export const isSchoolDay = (date: Date) => date.getDay() !== 0 && date.getDay() !== 6
