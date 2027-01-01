import { useState } from 'react'
import { getAttendance } from '../../api/attendanceApi'
import { formatDate, today } from '../../lib/format'
import { useData } from '../../lib/useData'
import { Notice } from '../ui/Notice'
import { EmptyState, Loaded } from '../ui/States'
import { StatusLabel } from '../ui/StatusLabel'
import { field, rows } from '../ui/styles'
import { AttendanceForm } from './AttendanceForm'
import { NotifiedList } from './NotifiedList'

export function AttendanceTab({ room }: { room: string }) {
  const [date, setDate] = useState(today)
  const result = useData(getAttendance, `${room}|${date}`)

  return (
    <div className="space-y-5">
      <div className="max-w-[260px]">
        <label htmlFor="date" className="mb-2 block font-medium">
          Day
        </label>
        <input
          id="date"
          type="date"
          required
          max={today()}
          value={date}
          // Typed dates can go past the limit, and a cleared date is not a day.
          onChange={(event) => event.target.value && event.target.value <= today() && setDate(event.target.value)}
          className={field()}
        />
      </div>

      <Loaded result={result} label="the attendance">
        {(data) => {
          if (data.rows.length === 0) return <EmptyState title="No students yet" text="Your school puts students in this class. They appear here when it does." />
          return (
            <>
              {!data.canEdit && (
                <Notice>
                  {data.homeroomTeacher
                    ? `${data.homeroomTeacher} is the homeroom teacher and takes attendance. You can see it here.`
                    : 'This class has no homeroom teacher yet. The school chooses one, and then attendance can be taken.'}
                </Notice>
              )}
              {data.canEdit && <AttendanceForm key={date} room={room} data={data} />}
              {!data.canEdit && !data.taken && <EmptyState title="Not taken yet" text={`There is no attendance for ${formatDate(date)}.`} />}
              {!data.canEdit && data.taken && (
                <ul className={rows}>
                  {data.rows.map((student) => (
                    <li key={student.id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                      <span className="min-w-0 font-medium">{student.name}</span>
                      <StatusLabel status={student.status} />
                    </li>
                  ))}
                </ul>
              )}
              <NotifiedList data={data} />
            </>
          )
        }}
      </Loaded>
    </div>
  )
}
