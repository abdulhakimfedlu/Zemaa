import { useState, type FormEvent } from 'react'
import { ApiError, messageOf } from '../api/errors'
import { getAbsence, sendReason } from '../api/parentApi'
import { ReasonLine } from '../components/attendance/ReasonLine'
import { Button, CallButton } from '../components/ui/Button'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { EmptyState, Loaded } from '../components/ui/States'
import { firstName, formatDay } from '../lib/format'
import { useData } from '../lib/useData'
import type { Child, Reason, ReasonState } from '../types'

export function ReasonPage({ child, date }: { child: Child; date: string }) {
  const result = useData(getAbsence, `${child.id}|${date}`)
  const name = firstName(child.name)

  return (
    <div className="max-w-[640px]">
      <PageHeader title="Tell the school why" text={`${name}, ${formatDay(date)}, ${child.school}`} back={{ to: `/${child.id}/attendance`, label: 'Attendance' }} />
      <Loaded result={result}>
        {({ status, reason }) => {
          if (reason) return <Answer child={child} reason={reason} />
          if (status !== 'Absent') return <EmptyState title="Nothing to tell" text={`${name} is not marked absent on this day.`} />
          return <ReasonForm child={child.id} date={date} />
        }}
      </Loaded>
    </div>
  )
}

const meaning: Record<ReasonState, string> = {
  Sent: 'The homeroom teacher reads it and decides. You will see the answer here.',
  Accepted: 'The school changed this day to excused.',
  'Not accepted': 'This day stays absent. Call the school if you have a question.',
}

function Answer({ child, reason }: { child: Child; reason: Reason }) {
  return (
    <Panel className="rise">
      <div role="status">
        <ReasonLine reason={reason} />
        {reason.note && <p className="mt-3 whitespace-pre-wrap break-words leading-7">{reason.note}</p>}
        <p className="mt-3 leading-7 text-soft">{meaning[reason.state]}</p>
      </div>
      {reason.state === 'Not accepted' && (
        <div className="mt-5 grid sm:flex">
          <CallButton phone={child.phone} />
        </div>
      )}
    </Panel>
  )
}

const choices = ['Sick', 'Family reason', 'Travel', 'Other']
const maxNote = 300

/** What was chosen and written stays when sending fails. */
function ReasonForm({ child, date }: { child: string; date: string }) {
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [problem, setProblem] = useState<{ field?: string; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  function fail(field: string | undefined, text: string) {
    setProblem({ field, text })
    if (field) document.getElementById(field)?.focus()
  }

  async function send(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    if (!reason) return fail('reason', 'Choose a reason.')
    if (reason === 'Other' && !note.trim()) return fail('note', 'Write a few words, so the teacher understands.')
    setProblem(null)
    setBusy(true)
    try {
      await sendReason({ child, date, reason, note })
    } catch (error) {
      fail(error instanceof ApiError ? error.field : undefined, messageOf(error))
    }
    setBusy(false)
  }

  const errorFor = (field: string) =>
    problem?.field === field && (
      <p id={`${field}-error`} role="alert" className="mt-2 text-stopped">
        {problem.text}
      </p>
    )

  return (
    <form noValidate onSubmit={send} className="rise space-y-6">
      <fieldset aria-describedby={problem?.field === 'reason' ? 'reason-error' : undefined}>
        <legend className="mb-3 text-lg font-medium tracking-tight">Why was your child absent?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {choices.map((choice, i) => (
            <label
              key={choice}
              className={`flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border px-5 text-lg focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${reason === choice ? 'border-accent bg-tint-strong font-medium' : 'border-line-strong bg-panel hover:bg-tint'}`}
            >
              <input
                id={i === 0 ? 'reason' : undefined}
                type="radio"
                name="reason"
                value={choice}
                checked={reason === choice}
                onChange={() => {
                  setReason(choice)
                  setProblem(null)
                }}
                className="h-5 w-5 accent-[rgb(var(--main))]"
              />
              {choice}
            </label>
          ))}
        </div>
        {errorFor('reason')}
      </fieldset>

      <div>
        <label htmlFor="note" className="mb-2 block font-medium">
          Short note {reason !== 'Other' && <span className="font-normal text-faint">(if you want)</span>}
        </label>
        <textarea
          id="note"
          rows={3}
          maxLength={maxNote}
          value={note}
          aria-invalid={problem?.field === 'note' || undefined}
          aria-describedby={problem?.field === 'note' ? 'note-error' : undefined}
          onChange={(event) => setNote(event.target.value)}
          className={`w-full rounded-2xl border bg-panel px-4 py-3 text-base leading-7 text-main ${problem?.field === 'note' ? 'border-stopped' : 'border-line-strong'}`}
        />
        {errorFor('note')}
      </div>

      {problem && !problem.field && (
        <Notice tone="stopped" role="alert">
          {problem.text}
        </Notice>
      )}
      <Button type="submit" look="main" busy={busy} className="w-full sm:w-auto">
        Send to the school
      </Button>
    </form>
  )
}
