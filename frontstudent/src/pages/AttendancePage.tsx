import { getAttendance } from '../api/studentApi'
import { MonthCalendar } from '../components/attendance/MonthCalendar'
import { statuses } from '../components/attendance/statuses'
import { AskLine } from '../components/ui/AskLine'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { EmptyState, Loaded } from '../components/ui/States'
import { TermSelect } from '../components/ui/TermSelect'
import { formatDay } from '../lib/format'
import { useData } from '../lib/useData'
import type { Attendance } from '../types'

export function AttendancePage({ term }: { term: string }) {
  const result = useData(getAttendance, term)
  const { data } = result

  return (
    <>
      <PageHeader title="Attendance" action={data && <TermSelect page="/attendance" terms={data.terms} term={data.term} />} />
      <Loaded result={result}>
        {(attendance) =>
          attendance.days === 0 ? (
            <EmptyState title="No attendance yet" text="Your days appear here after your teacher saves them." />
          ) : (
            <>
              <Summary attendance={attendance} />
              <div className="rise rise-1 mt-4 grid items-start gap-4 lg:grid-cols-2">
                <MonthCalendar key={attendance.term} records={attendance.records} />
                <OtherDays attendance={attendance} />
              </div>
              <AskLine>{`Is this wrong? Talk to your homeroom teacher${attendance.homeroomTeacher ? `, ${attendance.homeroomTeacher}` : ''}.`}</AskLine>
            </>
          )
        }
      </Loaded>
    </>
  )
}

function Summary({ attendance: { present, days, late, absent, excused } }: { attendance: Attendance }) {
  return (
    <div className="rise grid gap-4 lg:grid-cols-2">
      <Panel>
        <p className="text-soft">
          Present <span className="text-5xl font-medium tracking-tight text-main">{present}</span> of {days} days
        </p>
        {late > 0 && <p className="mt-2 text-soft">Late days count as present.</p>}
      </Panel>
      <dl className="grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-panel py-5">
        {[
          ['Late', late],
          ['Absent', absent],
          ['Excused', excused],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col justify-center px-4 sm:px-6">
            <dt className="text-soft">{label}</dt>
            <dd className="text-3xl font-medium tracking-tight">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Every day that was not simply present, newest first. */
function OtherDays({ attendance: { records } }: { attendance: Attendance }) {
  const days = records.filter((record) => record.status !== 'Present')

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-panel">
      <h2 className="px-5 py-4 text-lg font-medium tracking-tight sm:px-6">Late, absent and excused</h2>
      {days.length === 0 ? (
        <p className="border-t border-line px-5 py-5 text-soft sm:px-6">You were present every day.</p>
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {days.map(({ date, status }) => (
            <li key={date} className="flex min-h-14 items-center justify-between gap-4 px-5 py-3 sm:px-6">
              <span>{formatDay(date)}</span>
              <span className={`font-medium ${statuses[status].text}`}>{status}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
