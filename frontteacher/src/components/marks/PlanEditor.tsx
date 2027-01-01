import { useState } from 'react'
import { savePlan } from '../../api/marksApi'
import { readyPlans } from '../../data/readyPlans'
import { comparePlans, planMessage, planProblem, planTotal, resultText } from '../../lib/marks'
import { navigate } from '../../lib/router'
import { useAction } from '../../lib/useAction'
import type { MarksData, Part } from '../../types'
import { Button, ButtonLink } from '../ui/Button'
import { Confirm } from '../ui/Confirm'
import { Select } from '../ui/Fields'
import { Notice } from '../ui/Notice'
import { Panel } from '../ui/Panel'
import { field } from '../ui/styles'
import { BackToMarks } from './BackToMarks'

/** `points` stays text while typing, so "12." is possible. */
type Row = { id: string; name: string; points: string }

const toRows = (parts: Part[]): Row[] => parts.map((part) => ({ ...part, points: String(part.points) }))
const emptyRow = (): Row => ({ id: crypto.randomUUID(), name: '', points: '' })
const toParts = (rows: Row[]): Part[] => rows.map(({ id, name, points }) => ({ id, name, points: points.trim() ? Number(points.replace(',', '.')) : 0 }))

export function PlanEditor({ room, data }: { room: string; data: MarksData }) {
  const { works, students, term, copyFrom, closedAt } = data
  const [rows, setRows] = useState<Row[]>(() => (data.parts.length > 0 ? toRows(data.parts) : [emptyRow(), emptyRow()]))
  const [problem, setProblem] = useState('')
  const [confirming, setConfirming] = useState(false)
  const action = useAction()

  const parts = toParts(rows)
  const total = planTotal(parts)
  const hasMarks = works.some((work) => Object.keys(work.marks).length > 0)
  const changes = comparePlans(data.parts, parts, works, students.map(({ id }) => id))
  const changesTotals = hasMarks && changes.some(({ before, after }) => resultText(before) !== resultText(after))

  if (closedAt) return <Notice>This term is closed, so the plan cannot be changed.</Notice>

  function update(next: Row[]) {
    setRows(next)
    setProblem('')
  }

  const change = (id: string, value: Partial<Row>) => update(rows.map((row) => (row.id === id ? { ...row, ...value } : row)))
  const start = (list: { name: string; points: number }[]) => update(list.map(({ name, points }) => ({ id: crypto.randomUUID(), name, points: String(points) })))

  async function save() {
    await savePlan(room, term.id, parts)
    navigate(`/classes/${room}/marks/${term.id}`)
  }

  function submit() {
    const wrong = planProblem(parts)
    setProblem(wrong ?? '')
    if (wrong) return
    if (changesTotals) setConfirming(true)
    else void action.run(save)
  }

  return (
    <div className="space-y-5">
      <BackToMarks room={room} term={term.id} />

      {works.length === 0 && (
        <Panel title="Start from a ready plan" className="rise">
          <ul className="grid gap-3 md:grid-cols-3">
            {readyPlans.map((plan) => (
              <li key={plan.name}>
                <button
                  type="button"
                  onClick={() => start(plan.parts.map(([name, points]) => ({ name, points })))}
                  className="h-full w-full rounded-xl border border-line-strong p-4 text-left transition-colors hover:bg-tint-strong"
                >
                  <span className="block font-medium">{plan.name}</span>
                  <span className="mt-1 block text-sm leading-6 text-faint">{plan.parts.map(([name, points]) => `${name} ${points}`).join(', ')}</span>
                </button>
              </li>
            ))}
          </ul>
          {copyFrom.length > 0 && (
            <div className="mt-5 max-w-[460px]">
              <Select
                id="copy"
                label="Copy from another class"
                value=""
                options={[{ value: '', label: 'Choose a class' }, ...copyFrom.map(({ id, label }) => ({ value: id, label }))]}
                onChange={(id) => {
                  const found = copyFrom.find((item) => item.id === id)
                  if (found) start(found.parts)
                }}
              />
            </div>
          )}
        </Panel>
      )}

      <Panel title={`Grading plan, ${term.name.toLowerCase()}`} className="rise rise-1">
        <ul className="space-y-3">
          {rows.map((row, index) => {
            const used = works.some((work) => work.partId === row.id)
            return (
              <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_92px] items-center gap-2 border-b border-line pb-3 sm:grid-cols-[minmax(0,1fr)_110px_110px] sm:gap-3 sm:border-0 sm:pb-0">
                <input aria-label={`Name of part ${index + 1}`} placeholder="For example Quizzes" maxLength={40} value={row.name} onChange={(event) => change(row.id, { name: event.target.value })} className={field()} />
                <input aria-label={`Points of part ${index + 1}`} placeholder="Points" inputMode="decimal" value={row.points} onChange={(event) => change(row.id, { points: event.target.value })} className={field()} />
                {used ? (
                  <span className="col-span-2 text-sm text-faint sm:col-span-1 sm:text-center">Has works</span>
                ) : (
                  <button
                    type="button"
                    aria-label={`Remove part ${index + 1}`}
                    onClick={() => update(rows.filter((item) => item.id !== row.id))}
                    className="col-span-2 min-h-11 text-sm text-soft underline underline-offset-4 hover:text-main sm:col-span-1"
                  >
                    Remove
                  </button>
                )}
              </li>
            )
          })}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Button onClick={() => update([...rows, emptyRow()])}>Add a part</Button>
          <p role="status" className={`text-lg font-medium tabular-nums ${total === 100 ? 'text-active' : 'text-pending'}`}>
            {planMessage(parts)}
          </p>
        </div>
        <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-tint-strong">
          <div className={`h-full rounded-full transition-[width] duration-300 ${total === 100 ? 'bg-active' : 'bg-pending'}`} style={{ width: `${Math.max(0, Math.min(total, 100))}%` }} />
        </div>
        {(problem || action.problem) && (
          <div className="mt-4">
            <Notice tone="stopped" role="alert">
              {problem || action.problem}
            </Notice>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
          <Button look="main" busy={action.busy} onClick={submit}>
            Save plan
          </Button>
          <ButtonLink to={`/classes/${room}/marks/${term.id}`}>Cancel</ButtonLink>
        </div>
      </Panel>

      {confirming && (
        <Confirm title="Change the totals of this class?" action="Change the plan" onConfirm={save} onClose={() => setConfirming(false)}>
          <p>Marks are already entered. With the new plan these totals change:</p>
          <table className="mt-4 w-full text-left text-main">
            <thead>
              <tr className="border-b border-line text-sm text-faint">
                <th scope="col" className="py-2 pr-3 font-normal">Student</th>
                <th scope="col" className="py-2 pr-3 font-normal">Before</th>
                <th scope="col" className="py-2 font-normal">After</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {changes.map(({ id, before, after }) => (
                <tr key={id}>
                  <th scope="row" className="py-2 pr-3 font-medium">{students.find((student) => student.id === id)?.name}</th>
                  <td className="py-2 pr-3 tabular-nums text-soft">{resultText(before)}</td>
                  <td className="py-2 tabular-nums">{resultText(after)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Confirm>
      )}
    </div>
  )
}
