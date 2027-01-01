import { useCallback, useEffect, useRef, useState } from 'react'
import { changePublishedMark, saveMark, type MarkPlace } from '../../api/marksApi'
import { getDraft, setDraft } from '../../lib/drafts'
import { readMark } from '../../lib/marks'
import { useAction } from '../../lib/useAction'
import type { Mark } from '../../types'
import { Button } from '../ui/Button'
import { field } from '../ui/styles'

type MarkRowProps = {
  index: number
  student: { name: string; studentNumber: string }
  place: MarkPlace
  max: number
  saved?: Mark
  published: boolean
  locked: boolean
}

type State = '' | 'Saving...' | 'Saved' | 'Not saved yet. We keep trying.'

const waitToSave = 600
const waitToRetry = 4000

const textOf = (mark?: Mark) => (mark === undefined ? '' : String(mark))

export function MarkRow({ index, student, place, max, saved, published, locked }: MarkRowProps) {
  const { room, term, work, student: studentId } = place
  const draftKey = `mark|${room}|${term}|${work}|${studentId}`
  const [text, setText] = useState(() => (published ? null : getDraft(draftKey)) ?? textOf(saved))
  // Something typed before could not be saved, so it is tried again at once.
  const [state, setState] = useState<State>(() => (!published && getDraft(draftKey) !== null ? 'Not saved yet. We keep trying.' : ''))
  const [reason, setReason] = useState('')
  const action = useAction()
  const timer = useRef(0)
  const newest = useRef(text)

  const problem = readMark(text, max).problem
  const differs = readMark(text, max).mark !== saved

  const save = useCallback(
    async (typed: string) => {
      if (readMark(typed, max).problem) return setState('')
      setState('Saving...')
      try {
        await saveMark({ room, term, work, student: studentId }, typed)
        // Something newer was typed while this was saving. Its own save follows.
        if (newest.current !== typed) return
        setDraft(draftKey, null)
        setState('Saved')
      } catch {
        if (newest.current === typed) setState('Not saved yet. We keep trying.')
      }
    },
    [room, term, work, studentId, draftKey, max],
  )

  // The typed mark stays here and is sent again until it is saved.
  const waiting = state.startsWith('Not saved')
  useEffect(() => {
    if (!waiting) return
    const again = () => void save(newest.current)
    const retry = window.setInterval(again, waitToRetry)
    window.addEventListener('online', again)
    return () => {
      window.clearInterval(retry)
      window.removeEventListener('online', again)
    }
  }, [waiting, save])

  function type(value: string) {
    setText(value)
    newest.current = value
    if (published) return
    setDraft(draftKey, value)
    setState('')
    // Not stopped when the page is left, so the last mark is saved too.
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => void save(value), waitToSave)
  }

  function next() {
    if (!published && getDraft(draftKey) !== null) {
      window.clearTimeout(timer.current)
      void save(newest.current)
    }
    const input = document.getElementById(`mark-${index + 1}`)
    if (input instanceof HTMLInputElement) {
      input.focus()
      input.select()
    }
  }

  async function changePublished() {
    if (await action.run(() => changePublishedMark(place, text, reason))) setReason('')
  }

  return (
    <li className="px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label htmlFor={`mark-${index}`} className="min-w-0 flex-1 font-medium">
          {student.name} <span className="text-sm font-normal text-faint">{student.studentNumber}</span>
        </label>
        <div className="order-last flex w-full items-center gap-2 md:order-none md:w-auto">
          <input
            id={`mark-${index}`}
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="next"
            placeholder="Not marked"
            disabled={locked}
            value={text}
            aria-invalid={problem ? true : undefined}
            aria-describedby={`mark-${index}-note`}
            onChange={(event) => type(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              next()
            }}
            className={`${field(problem)} !w-[116px] tabular-nums disabled:opacity-60`}
          />
          {(['Missed', 'Excused'] as const).map((choice) => (
            <button
              key={choice}
              type="button"
              disabled={locked}
              aria-pressed={text === choice}
              aria-label={`${choice}, ${student.name}`}
              onClick={() => type(text === choice ? '' : choice)}
              className={`min-h-11 flex-1 rounded-xl border px-3 text-sm transition-colors disabled:opacity-60 md:flex-none ${text === choice ? 'border-accent bg-tint-strong font-medium' : 'border-line text-soft hover:bg-tint'}`}
            >
              {choice}
            </button>
          ))}
        </div>
        <p id={`mark-${index}-note`} role="status" className={`max-w-[50%] text-right text-sm md:w-[170px] md:max-w-none md:text-left ${problem ? 'text-stopped' : waiting ? 'text-pending' : 'text-faint'}`}>
          {problem ?? state}
        </p>
      </div>

      {published && differs && !locked && (
        <form
          className="mt-3 space-y-3 rounded-xl border border-line-strong bg-tint p-4"
          onSubmit={(event) => {
            event.preventDefault()
            void changePublished()
          }}
        >
          <label htmlFor={`reason-${index}`} className="block font-medium">
            Why do you change this mark?
          </label>
          <input id={`reason-${index}`} maxLength={200} autoComplete="off" value={reason} onChange={(event) => setReason(event.target.value)} className={field(action.problem)} />
          {action.problem && (
            <p role="alert" className="text-sm text-stopped">
              {action.problem}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" look="main" busy={action.busy} disabled={!!problem}>
              Save the change
            </Button>
            <Button onClick={() => type(textOf(saved))}>Keep the old mark</Button>
          </div>
        </form>
      )}
    </li>
  )
}
