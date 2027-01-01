import { useState } from 'react'
import { dayIn, formatDay, formatMonth } from '../../lib/format'
import type { DayRecord, DayStatus } from '../../types'
import { Icon } from '../ui/Icon'
import { statuses } from './statuses'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const arrow = 'grid h-12 w-12 place-items-center rounded-full border border-line-strong hover:bg-tint-strong disabled:cursor-not-allowed disabled:opacity-30'

/** One month at a time. `records` has at least one day, newest first. */
export function MonthCalendar({ records }: { records: DayRecord[] }) {
  // Only months that have a saved day, newest first. 0 is the newest.
  const months = [...new Set(records.map((record) => record.date.slice(0, 7)))]
  const [chosen, setChosen] = useState(months[0])
  const index = Math.max(0, months.indexOf(chosen))
  const month = months[index]

  const byDate = new Map(records.map((record) => [record.date, record.status]))
  const [year, number] = month.split('-').map(Number)
  const length = new Date(year, number, 0).getDate()
  const emptyBefore = (new Date(year, number - 1, 1).getDay() + 6) % 7

  return (
    <section aria-label="Calendar" className="rounded-2xl border border-line bg-panel p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button type="button" aria-label="Month before" disabled={index === months.length - 1} onClick={() => setChosen(months[index + 1])} className={arrow}>
          <Icon name="arrow" className="h-5 w-5 rotate-180" />
        </button>
        <h2 aria-live="polite" className="text-lg font-medium tracking-tight">
          {formatMonth(month)}
        </h2>
        <button type="button" aria-label="Month after" disabled={index === 0} onClick={() => setChosen(months[index - 1])} className={arrow}>
          <Icon name="arrow" />
        </button>
      </div>

      <div aria-hidden="true" className="mb-2 grid grid-cols-7 gap-1.5 text-center text-sm text-faint">
        {weekdays.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <ol className="grid grid-cols-7 gap-1.5">
        {Array.from({ length }, (_, day) => {
          const date = dayIn(month, day + 1)
          const status = byDate.get(date)
          return (
            <li
              key={date}
              style={day === 0 ? { gridColumnStart: emptyBefore + 1 } : undefined}
              className={`flex h-[52px] flex-col items-center justify-center rounded-lg border leading-5 sm:h-14 ${status ? statuses[status].box : 'border-transparent text-faint'}`}
            >
              <span aria-hidden="true" className="text-sm">
                {day + 1}
              </span>
              {status && (
                <span aria-hidden="true" className="text-sm font-semibold">
                  {statuses[status].letter}
                </span>
              )}
              <span className="sr-only">{status ? `${formatDay(date)}: ${status}` : formatDay(date)}</span>
            </li>
          )
        })}
      </ol>

      <ul aria-label="What the letters mean" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-soft">
        {(Object.keys(statuses) as DayStatus[]).map((status) => (
          <li key={status}>
            <span className={`font-semibold ${statuses[status].text}`}>{statuses[status].letter}</span> {status}
          </li>
        ))}
      </ul>
    </section>
  )
}
