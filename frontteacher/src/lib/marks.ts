/*
 * ALL MARK CALCULATIONS ARE HERE, and tests/marks.test.ts checks them.
 * Nothing is rounded until it is shown.
 */
import type { Mark, Part, Result, Work } from '../types'

/* ---------- The grading plan ---------- */

/** Hides tiny computer errors such as 30.000000000000004. */
const clean = (value: number) => Number(value.toFixed(6))

export const planTotal = (parts: Pick<Part, 'points'>[]) => clean(parts.reduce((sum, part) => sum + (Number.isFinite(part.points) ? part.points : 0), 0))

/** "90 of 100, add 10 more". */
export function planMessage(parts: Pick<Part, 'points'>[]) {
  const total = planTotal(parts)
  if (total < 100) return `${total} of 100, add ${clean(100 - total)} more`
  if (total > 100) return `${total} of 100, remove ${clean(total - 100)}`
  return '100 of 100'
}

/** Why this plan cannot be saved, or nothing when it can. */
export function planProblem(parts: Pick<Part, 'name' | 'points'>[]): string | undefined {
  if (parts.some((part) => !part.name.trim())) return 'Give every part a name.'
  if (new Set(parts.map((part) => part.name.trim().toLowerCase())).size < parts.length) return 'Two parts have the same name.'
  if (parts.some((part) => !Number.isFinite(part.points) || part.points <= 0)) return 'Every part needs more than 0 points.'
  if (planTotal(parts) !== 100) return planMessage(parts)
}

/* ---------- One mark ---------- */

/** Reads what the teacher typed. An empty field is "not marked", never 0. */
export function readMark(typed: string, max: number): { mark?: Mark; problem?: string } {
  const text = typed.trim().replace(',', '.')
  if (!text) return {}
  if (/^missed$/i.test(text)) return { mark: 'Missed' }
  if (/^excused$/i.test(text)) return { mark: 'Excused' }
  if (/^-\d/.test(text)) return { problem: 'A mark cannot be below 0.' }
  if (!/^(\d+\.?\d*|\.\d+)$/.test(text)) return { problem: 'Write a number, such as 8 or 8.5.' }
  const mark = Number(text)
  if (mark > max) return { problem: `The most is ${max}.` }
  if (/\.\d{3,}$/.test(text)) return { problem: 'Use 2 decimals at most.' }
  return { mark }
}

export const markText = (mark?: Mark) => (mark === undefined ? 'Not marked' : String(mark))

/* ---------- Results ---------- */

export type PartResult = {
  /** Points of the plan, or nothing while no work of this part counts. */
  points?: number
  /** False while a mark is missing. */
  complete: boolean
}

/** Earned divided by possible, times the points of the part. */
export function partResult(part: Part, works: Work[], studentId: string): PartResult {
  const own = works.filter((work) => work.partId === part.id)
  const marked = own.filter((work) => work.marks[studentId] !== undefined)
  const counted = marked.filter((work) => work.marks[studentId] !== 'Excused')
  const complete = own.length > 0 && marked.length === own.length
  const possible = counted.reduce((sum, work) => sum + work.max, 0)
  if (possible === 0) return { complete }
  const earned = counted.reduce((sum, work) => {
    const mark = work.marks[studentId]
    return sum + (typeof mark === 'number' ? mark : 0)
  }, 0)
  return { points: (earned / possible) * part.points, complete }
}

/** Parts without a counted mark are left out of both numbers: 49 of 60 so far. */
export function studentResult(parts: Part[], works: Work[], studentId: string): Result {
  const results = parts.map((part) => ({ part, ...partResult(part, works, studentId) }))
  const counted = results.filter((result) => result.points !== undefined)
  return {
    total: counted.reduce((sum, result) => sum + result.points!, 0),
    outOf: clean(counted.reduce((sum, result) => sum + result.part.points, 0)),
    complete: parts.length > 0 && results.every((result) => result.complete),
  }
}

/** One decimal, only for showing. */
export const shown = (value: number) => String(Math.round(Number((value * 10).toFixed(6))) / 10)

export function resultText({ total, outOf, complete }: Result) {
  if (outOf === 0) return 'No marks yet'
  return `${shown(total)} of ${outOf}${complete ? '' : ' so far'}`
}

/* ---------- Before a change or the end of a term ---------- */

/** Every student's total with the plan now and with the new one. */
export const comparePlans = (now: Part[], next: Part[], works: Work[], studentIds: string[]) =>
  studentIds.map((id) => ({ id, before: studentResult(now, works, id), after: studentResult(next, works, id) }))

/** What must be finished before a term can be closed. */
export function notFinished(parts: Part[], works: Work[], students: { id: string; name: string }[]): string[] {
  return [
    ...parts.filter((part) => !works.some((work) => work.partId === part.id)).map((part) => `${part.name} has no work yet`),
    ...works.flatMap((work) => {
      const missing = students.filter((student) => work.marks[student.id] === undefined)
      return missing.length > 0 ? [`${work.name}: ${missing.map((student) => student.name).join(', ')} not marked`] : []
    }),
    ...works.filter((work) => !work.published).map((work) => `${work.name} is not published`),
  ]
}
