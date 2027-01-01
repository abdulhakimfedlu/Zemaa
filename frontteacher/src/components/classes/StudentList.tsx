import { useState } from 'react'
import { resultText } from '../../lib/marks'
import type { Attendance, StudentRow } from '../../types'
import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'
import { EmptyState } from '../ui/States'

/** Late still means the student came. */
const attended = ({ days, present, late }: Attendance) => (days === 0 ? 'Not taken yet' : `${present + late} of ${days} days`)

const columns = 'sm:grid sm:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_20px] sm:items-center sm:gap-4'

export function StudentList({ room, students }: { room: string; students: StudentRow[] }) {
  const [search, setSearch] = useState('')
  const wanted = search.trim().toLowerCase()
  const found = students.filter((student) => `${student.name} ${student.studentNumber}`.toLowerCase().includes(wanted))

  if (students.length === 0) return <EmptyState title="No students yet" text="Your school puts students in this class. They appear here when it does." />

  return (
    <>
      <label htmlFor="search" className="mb-2 block font-medium">
        Search by name or number
      </label>
      <input
        id="search"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="mb-5 min-h-11 w-full max-w-[420px] rounded-xl border border-line-strong bg-tint px-4 py-2.5 text-base text-main"
      />

      {found.length === 0 ? (
        <EmptyState title="No student matches" text="Try another name or number." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-panel">
          <div aria-hidden="true" className={`hidden border-b border-line px-5 py-3.5 text-sm text-faint ${columns}`}>
            <span>Name</span>
            <span>Student number</span>
            <span>Attendance</span>
            <span>Marks so far</span>
          </div>
          <ul className="divide-y divide-line">
            {found.map((student) => (
              <li key={student.id}>
                <Link to={`/classes/${room}/students/${student.id}`} className={`group flex min-h-16 items-center gap-3 px-4 py-3 -outline-offset-2 transition-colors hover:bg-tint sm:px-5 ${columns}`}>
                  <span className="min-w-0 flex-1 font-medium">
                    {student.name}
                    <span className="block text-sm font-normal text-faint sm:hidden">{student.studentNumber}</span>
                  </span>
                  <span className="hidden text-soft sm:block">{student.studentNumber}</span>
                  <span className="text-right text-sm text-soft sm:text-left sm:text-base">
                    <span className="sr-only">Attendance: </span>
                    {attended(student.attendance)}
                    <span className="block text-faint sm:hidden">{resultText(student.result)}</span>
                  </span>
                  <span className="hidden tabular-nums text-soft sm:block">{resultText(student.result)}</span>
                  <Icon name="arrow" className="h-4 w-4 text-faint transition group-hover:translate-x-1 group-hover:text-main" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
