import { useState } from 'react'
import { addWork, closeTerm } from '../../api/marksApi'
import { draftKeys } from '../../lib/drafts'
import { count, formatDate, formatTime } from '../../lib/format'
import { notFinished } from '../../lib/marks'
import { navigate } from '../../lib/router'
import { required } from '../../lib/rules'
import { useForm } from '../../lib/useForm'
import type { MarksData } from '../../types'
import { Button, ButtonLink } from '../ui/Button'
import { Confirm } from '../ui/Confirm'
import { Select, TextField } from '../ui/Fields'
import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'
import { Notice } from '../ui/Notice'
import { Panel } from '../ui/Panel'
import { EmptyState } from '../ui/States'
import { StatusLabel } from '../ui/StatusLabel'
import { ResultTable } from './ResultTable'

export function MarksOverview({ room, data }: { room: string; data: MarksData }) {
  const { parts, works, students, term, closedAt, history } = data
  const [adding, setAdding] = useState(false)
  const [closing, setClosing] = useState(false)
  const base = `/classes/${room}/marks/${term.id}`
  const missing = closing ? notFinished(parts, works, students) : []

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full max-w-[260px]">
          <Select id="term" label="Term" value={term.id} options={data.terms.map(({ id, name }) => ({ value: id, label: name }))} onChange={(id) => navigate(`/classes/${room}/marks/${id}`)} />
        </div>
        {closedAt && <StatusLabel status="Closed" />}
      </div>

      {closedAt && <Notice>This term was closed on {formatDate(closedAt)}. The marks cannot be changed. Only the school can open it again.</Notice>}

      {parts.length === 0 ? (
        <EmptyState
          title="Make a grading plan first"
          text="The plan says what counts in this term, such as quizzes and exams. All parts together make 100 points."
          action={<ButtonLink to={`${base}/plan`} look="main">Make a plan</ButtonLink>}
        />
      ) : (
        <>
          <Panel title="Grading plan" action={!closedAt && <ButtonLink to={`${base}/plan`}>Change plan</ButtonLink>} className="rise">
            <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
              {parts.map((part) => (
                <li key={part.id} className="flex items-baseline justify-between gap-3 rounded-xl border border-line px-4 py-3">
                  <span className="min-w-0 break-words">{part.name}</span>
                  <span className="whitespace-nowrap text-sm text-faint">
                    <span className="text-xl font-medium tabular-nums text-main">{part.points}</span> points
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel
            title="Quizzes, assignments and exams"
            action={
              !closedAt && !adding && (
                <Button look="main" onClick={() => setAdding(true)}>
                  Add work
                </Button>
              )
            }
            className="rise rise-1"
          >
            {adding && <AddWork room={room} data={data} onClose={() => setAdding(false)} />}
            {works.length === 0 && !adding && <p className="leading-6 text-soft">Nothing yet. Add the first quiz, assignment or exam.</p>}
            <ul className="divide-y divide-line">
              {parts.flatMap((part) =>
                works
                  .filter((work) => work.partId === part.id)
                  .map((work) => {
                    const marked = students.filter(({ id }) => work.marks[id] !== undefined).length
                    return (
                      <li key={work.id}>
                        <Link to={`${base}/${work.id}`} className="group flex min-h-16 items-center gap-3 py-3 sm:gap-4 -outline-offset-2">
                          <span className="min-w-0 flex-1">
                            <span className="block break-words font-medium underline-offset-4 group-hover:underline">{work.name}</span>
                            <span className="block text-sm text-faint">
                              {part.name}, out of {work.max}
                            </span>
                            <span className="block text-sm text-faint">
                              {marked} of {students.length} marked
                            </span>
                          </span>
                          {draftKeys(`mark|${room}|${term.id}|${work.id}|`).length > 0 ? <StatusLabel status="Not saved yet" /> : <StatusLabel status={work.published ? 'Published' : 'Private'} />}
                          <Icon name="arrow" className="h-4 w-4 text-faint transition group-hover:translate-x-1 group-hover:text-main" />
                        </Link>
                      </li>
                    )
                  }),
              )}
            </ul>
          </Panel>

          <Panel title="Results" className="rise rise-2">
            {students.length === 0 ? <p className="leading-6 text-soft">No students in this class yet.</p> : <ResultTable data={data} />}
          </Panel>

          {!closedAt && (
            <Panel title="End of term" action={<Button onClick={() => setClosing(true)}>Close term</Button>} className="rise rise-3">
              <p className="max-w-[600px] leading-6 text-soft">Close the term when every mark is ready. After that the marks are locked, and only the school can open them again.</p>
            </Panel>
          )}
        </>
      )}

      {history.length > 0 && (
        <Panel title="Changed marks">
          <ul className="divide-y divide-line">
            {history.map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <span className="block font-medium">
                  {item.student}, {item.work}: {item.from} to {item.to}
                </span>
                <span className="block break-words leading-6 text-soft">{item.reason}</span>
                <span className="text-sm text-faint">
                  {item.by}, {formatTime(item.at)}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {closing && missing.length === 0 && (
        <Confirm title={`Close ${term.name.toLowerCase()}?`} action="Close term" danger onConfirm={() => closeTerm(room, term.id)} onClose={() => setClosing(false)}>
          All marks of {count(students.length, 'student')} are ready. After closing you cannot change them. Only the school can open the term again.
        </Confirm>
      )}
      {closing && missing.length > 0 && (
        <Notice tone="stopped" role="alert">
          <p className="font-medium">The term cannot be closed yet.</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {missing.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </Notice>
      )}
    </div>
  )
}

function AddWork({ room, data, onClose }: { room: string; data: MarksData; onClose: () => void }) {
  const form = useForm({ partId: data.parts[0].id, name: '', max: '10' }, { name: required('Give the work a name, such as Quiz 1.'), max: (value) => (Number(value) > 0 ? undefined : 'Write a number above 0.') })

  return (
    <form
      noValidate
      className="mb-5 space-y-4 rounded-xl border border-line-strong bg-tint p-4"
      onSubmit={(event) =>
        form.submit(event, async ({ partId, name, max }) => {
          const id = await addWork(room, data.term.id, { partId, name, max: Number(max) })
          navigate(`/classes/${room}/marks/${data.term.id}/${id}`)
        })
      }
    >
      <div className="grid gap-4 md:grid-cols-3">
        <Select id="partId" label="Part of the plan" value={form.values.partId} options={data.parts.map(({ id, name }) => ({ value: id, label: name }))} onChange={(value) => form.change('partId', value)} />
        <TextField form={form} name="name" label="Name" maxLength={60} />
        <TextField form={form} name="max" label="Highest mark" inputMode="decimal" />
      </div>
      {form.problem && (
        <Notice tone="stopped" role="alert">
          {form.problem}
        </Notice>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" look="main" busy={form.busy}>
          Add and enter marks
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </div>
    </form>
  )
}
