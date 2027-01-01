import { getAttendance } from '../api/parentApi'
import { MonthCalendar } from '../components/attendance/MonthCalendar'
import { ReasonLine } from '../components/attendance/ReasonLine'
import { statuses } from '../components/attendance/statuses'
import { AskLine } from '../components/ui/AskLine'
import { ButtonLink } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { EmptyState, Loaded } from '../components/ui/States'
import { TermSelect } from '../components/ui/TermSelect'
import { firstName, formatDay } from '../lib/format'
import { useData } from '../lib/useData'
import type { Attendance, Child } from '../types'

export function AttendancePage({ child, term }: { child: Child; term: string }) {
  const result = useData(getAttendance, `${child.id}|${term}`)
  const { data } = result
  const name = firstName(child.name)

  return (
    <>
      <PageHeader title="Attendance" tab={`Attendance of ${name}`} action={data && <TermSelect page={`/${child.id}/attendance`} terms={data.terms} term={data.term} />} />
      <Loaded result={result}>
        {(attendance) =>
          attendance.days === 0 ? (
            <EmptyState title="No attendance yet" text={`The days of ${name} appear here after the teacher saves them.`} />
          ) : (
            <>
              <Summary attendance={attendance} />
              <div className="rise rise-1 mt-4 grid items-start gap-4 lg:grid-cols-2">
                <MonthCalendar key={attendance.term} records={attendance.records} />
                <OtherDays child={child} attendance={attendance} />
              </div>
              <AskLine>{`Is this wrong? Call the school: ${child.phone}.${attendance.homeroomTeacher ? ` The homeroom teacher is ${attendance.homeroomTeacher}.` : ''}`}</AskLine>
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

/** Every day that was not simply present, newest first, with the reason that was sent. */
function OtherDays({ child, attendance: { records } }: { child: Child; attendance: Attendance }) {
  const days = records.filter((record) => record.status !== 'Present')

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-panel">
      <h2 className="px-5 py-4 text-lg font-medium tracking-tight sm:px-6">Late, absent and excused</h2>
      {days.length === 0 ? (
        <p className="border-t border-line px-5 py-5 text-soft sm:px-6">{firstName(child.name)} was present every day.</p>
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {days.map(({ date, status, reason }) => (
            <li key={date} className="px-5 py-4 sm:px-6">
              <span className="flex items-center justify-between gap-4">
                <span>{formatDay(date)}</span>
                <span className={`font-medium ${statuses[status].text}`}>{status}</span>
              </span>
              {reason && (
                <span className="mt-2 block">
                  <ReasonLine reason={reason} />
                </span>
              )}
              {status === 'Absent' && !reason && (
                <span className="mt-3 grid sm:inline-grid">
                  <ButtonLink to={`/${child.id}/reason/${date}`}>Tell the school why</ButtonLink>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
