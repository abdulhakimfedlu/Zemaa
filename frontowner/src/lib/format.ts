const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const timeFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

/** Reads a plain day such as 2026-12-30 as local time, so it never shows as the day before. */
const toDate = (value: string) => new Date(value.length === 10 ? `${value}T00:00:00` : value)

export const formatDate = (value: string) => dateFormat.format(toDate(value))
export const formatDateTime = (value: string) => timeFormat.format(new Date(value))

export const formatMoney = (birr: number) => `${birr.toLocaleString('en')} Birr`

/** The local calendar day as 2026-12-30, the same form a date field uses. */
export const dayOf = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')

export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

export const includesText = (text: string, search: string) => text.toLowerCase().includes(search.trim().toLowerCase())
