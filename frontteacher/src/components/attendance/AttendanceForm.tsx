import { useState } from 'react'
import { answerReason, saveAttendance, undoAttendance } from '../../api/attendanceApi'
import { undoSeconds } from '../../data/demo'
import { getDraft, setDraft } from '../../lib/drafts'
import { count, today } from '../../lib/format'
import { useAction } from '../../lib/useAction'
import { useNow } from '../../lib/useNow'
import type { AttendanceData, AttendanceStatus } from '../../types'
import { Button } from '../ui/Button'
import { Notice } from '../ui/Notice'
import { StatusLabel } from '../ui/StatusLabel'
import { rows } from '../ui/styles'

type Statuses = Record<string, AttendanceStatus>

const choices: AttendanceStatus[] = ['Present', 'Absent', 'Late', 'Excused']

const chosen: Record<AttendanceStatus, string> = {
  Present: 'border-active/50 bg-active/10 font-medium text-active',
  Absent: 'border-stopped/60 bg-stopped/15 font-medium text-stopped',
  Late: 'border-pending/60 bg-pending/15 font-medium text-pending',
  Excused: 'border-line-strong bg-tint-strong font-medium',
}

function readDraft(key: string): Statuses | null {
  try {
    return JSON.parse(getDraft(key) ?? 'null') as Statuses | null
  } catch {
    return null
  }
}

/** Everyone starts as Present, so the teacher taps only the others. */
export function AttendanceForm({ room, data }: { room: string; data: AttendanceData }) {
  const draftKey = `attendance|${room}|${data.date}`
  const [changed, setChanged] = useState<Statuses>(() => readDraft(draftKey) ?? {})
  const [saved, setSaved] = useState('')
  const { busy, problem, run } = useAction()
  const now = useNow()

  const statusOf = (id: string) => changed[id] ?? data.rows.find((row) => row.id === id)?.status ?? 'Present'
  const isChanged = data.rows.some((row) => statusOf(row.id) !== row.status)
  const totals = choices.map((status) => [status, data.rows.filter((row) => statusOf(row.id) === status).length] as const)

  function keep(next: Statuses) {
    setChanged(next)
    setDraft(draftKey, Object.keys(next).length > 0 ? JSON.stringify(next) : null)
  }

  async function save() {
    const statuses = Object.fromEntries(data.rows.map((row) => [row.id, statusOf(row.id)]))
    setSaved('')
    if (await run(() => saveAttendance(room, data.date, statuses))) {
      // Shown until the saved list has loaded, so nothing jumps.
      setChanged(statuses)
      setDraft(draftKey, null)
      setSaved('Attendance saved.')
    }
  }

  async function undo() {
    setSaved('')
    let before: Statuses = {}
    if (await run(async () => (before = await undoAttendance(room, data.date)))) {
      setChanged(Object.fromEntries(data.rows.map((row) => [row.id, before[row.id] ?? 'Present'])))
      setDraft(draftKey, null)
      setSaved('The last save was undone. Nobody was notified.')
    }
  }

  async function answer(reasonId: string, studentId: string, accept: boolean) {
    setSaved('')
    if (!(await run(() => answerReason(reasonId, accept)))) return
    // The row follows the saved status again. What was changed for others stays.
    keep(Object.fromEntries(Object.entries(changed).filter(([id, status]) => id !== studentId && status !== data.rows.find((row) => row.id === id)?.status)))
  }

  const seconds = data.undoUntil ? Math.min(undoSeconds, Math.max(1, Math.ceil((data.undoUntil - now) / 1000))) : 0
  const time = seconds > 60 ? count(Math.ceil(seconds / 60), 'minute') : count(seconds, 'second')

  return (
    <div className="space-y-5">
      <ul className={rows}>
        {data.rows.map((student) => (
          <li key={student.id} className="px-4 py-3 sm:px-5">
            <div className="items-center gap-4 md:flex">
              <span className="block min-w-0 flex-1 font-medium">
                {student.name} <span className="text-sm font-normal text-faint">{student.studentNumber}</span>
              </span>
              <span role="group" aria-label={student.name} className="mt-2 grid grid-cols-4 gap-1.5 md:mt-0 md:w-[380px]">
                {choices.map((status) => (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={statusOf(student.id) === status}
                    onClick={() => {
                      setSaved('')
                      keep({ ...changed, [student.id]: status })
                    }}
                    className={`min-h-11 rounded-xl border px-1 text-sm transition-colors ${statusOf(student.id) === status ? chosen[status] : 'border-line text-soft hover:bg-tint'}`}
                  >
                    {status}
                  </button>
                ))}
              </span>
            </div>
            {data.reasons
              .filter((reason) => reason.studentId === student.id)
              .map((reason) => (
                <Reason key={reason.id} reason={reason} canAnswer={student.status === 'Absent' && reason.state === 'Sent'} busy={busy} onAnswer={(accept) => answer(reason.id, student.id, accept)} />
              ))}
          </li>
        ))}
      </ul>

      <div role="status" className="space-y-3 empty:hidden">
        {saved && <Notice>{saved}</Notice>}
        {data.undoUntil && (
          <Notice tone="pending">
            <span className="flex flex-wrap items-center justify-between gap-3">
              {data.waiting ? `${count(data.waiting.parents, 'parent')} will be notified in ${time}` : `You can undo this for ${time}`}
              <Button onClick={undo} disabled={busy}>
                Undo
              </Button>
            </span>
          </Notice>
        )}
      </div>
      {problem && (
        <Notice tone="stopped" role="alert">
          {problem}
        </Notice>
      )}

      {/* Above the menu on phones, so the totals and the button stay in reach. */}
      <div className="sticky bottom-20 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line-strong bg-raised p-3 sm:px-5 lg:bottom-4">
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {totals.map(([status, number]) => (
            <div key={status} className="flex gap-1.5">
              <dt className="text-faint">{status}</dt>
              <dd className="font-medium tabular-nums">{number}</dd>
            </div>
          ))}
        </dl>
        <Button look="main" busy={busy} disabled={data.taken && !isChanged} onClick={save} className="w-full sm:w-auto">
          Save attendance
        </Button>
      </div>
      {data.date !== today() && <p className="text-sm text-faint">A change to a day before sends no messages.</p>}
    </div>
  )
}

type ReasonProps = { reason: AttendanceData['reasons'][number]; canAnswer: boolean; busy: boolean; onAnswer: (accept: boolean) => void }

/** What the parent wrote about the absence. Accepting it changes Absent to Excused. */
function Reason({ reason: { parent, reason, note, state }, canAnswer, busy, onAnswer }: ReasonProps) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-tint px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm text-faint">Reason from {parent}</p>
        <p className="break-words font-medium">{reason}</p>
        {note && <p className="break-words leading-6 text-soft">{note}</p>}
      </div>
      {canAnswer ? (
        <div className="flex flex-wrap gap-2">
          <Button disabled={busy} onClick={() => onAnswer(true)}>
            Accept as excused
          </Button>
          <Button disabled={busy} onClick={() => onAnswer(false)}>
            Do not accept
          </Button>
        </div>
      ) : (
        <StatusLabel status={state} />
      )}
    </div>
  )
}
