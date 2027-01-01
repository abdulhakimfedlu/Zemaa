import assert from 'node:assert/strict'
import test from 'node:test'
import { comparePlans, notFinished, partResult, planMessage, planProblem, readMark, resultText, shown, studentResult } from '../src/lib/marks.ts'
import type { Mark, Part, Work } from '../src/types.ts'

const plan: Part[] = [
  { id: 'quizzes', name: 'Quizzes', points: 10 },
  { id: 'assignments', name: 'Assignments', points: 20 },
  { id: 'mid', name: 'Mid exam', points: 30 },
  { id: 'final', name: 'Final exam', points: 40 },
]
const work = (partId: string, max: number, mark?: Mark): Work => ({ id: `${partId}-${max}-${mark}`, partId, name: partId, max, published: false, marks: mark === undefined ? {} : { sara: mark } })
const withPoints = (...points: number[]) => points.map((value, i) => ({ name: `Part ${i}`, points: value }))
const saraSoFar = [work('quizzes', 10, 8), work('assignments', 10, 8), work('assignments', 10, 9), work('mid', 30, 24)]

test('a plan of 90 cannot be saved and says how much to add', () => {
  assert.equal(planProblem(withPoints(40, 50)), '90 of 100, add 10 more')
})

test('a plan of 100 can be saved', () => {
  assert.equal(planProblem(withPoints(10, 20, 30, 40)), undefined)
  assert.equal(planMessage(withPoints(33.3, 33.3, 33.4)), '100 of 100')
  assert.equal(planProblem(withPoints(33.3, 33.3, 33.4)), undefined)
})

test('a plan of 110 cannot be saved and says how much to remove', () => {
  assert.equal(planProblem(withPoints(60, 50)), '110 of 100, remove 10')
})

test('a plan needs names, different ones, and points above 0', () => {
  assert.match(planProblem([{ name: ' ', points: 100 }])!, /name/)
  assert.match(planProblem([{ name: 'Test', points: 50 }, { name: 'test ', points: 50 }])!, /same name/)
  assert.match(planProblem(withPoints(100, 0))!, /more than 0/)
  assert.ok(planProblem([]))
})

test('assignments of 8 and 9 out of 10 give 17 of 20 points', () => {
  assert.equal(partResult(plan[1], saraSoFar, 'sara').points, 17)
})

test('Sara has 49 of 60 so far, and 81 after the final exam', () => {
  assert.equal(resultText(studentResult(plan, saraSoFar, 'sara')), '49 of 60 so far')
  assert.equal(resultText(studentResult(plan, [...saraSoFar, work('final', 40)], 'sara')), '49 of 60 so far')
  const final = studentResult(plan, [...saraSoFar, work('final', 40, 32)], 'sara')
  assert.equal(shown(final.total), '81')
  assert.equal(resultText(final), '81 of 100')
})

test('an empty mark is not marked, and is not a 0', () => {
  assert.deepEqual(readMark('  ', 10), {})
  assert.deepEqual(readMark('0', 10), { mark: 0 })
  const result = partResult(plan[0], [work('quizzes', 10, 8), work('quizzes', 10)], 'sara')
  assert.equal(result.points, 8)
  assert.equal(result.complete, false)
  assert.equal(resultText(studentResult(plan, [], 'sara')), 'No marks yet')
})

test('a missed work counts as 0', () => {
  assert.equal(partResult(plan[0], [work('quizzes', 10, 8), work('quizzes', 10, 'Missed')], 'sara').points, 4)
})

test('an excused work is left out', () => {
  const result = partResult(plan[0], [work('quizzes', 10, 8), work('quizzes', 10, 'Excused')], 'sara')
  assert.deepEqual([result.points, result.complete], [8, true])
  // Nothing counts in a part that is excused completely.
  const all = studentResult(plan, [...saraSoFar, work('final', 40, 'Excused')], 'sara')
  assert.equal(resultText(all), '49 of 60')
})

test('a mark above the maximum, below 0 or not a number is refused', () => {
  assert.equal(readMark('11', 10).problem, 'The most is 10.')
  assert.match(readMark('-1', 10).problem!, /below 0/)
  assert.ok(readMark('ten', 10).problem)
  assert.ok(readMark('1e1', 10).problem)
  assert.ok(readMark('8.555', 10).problem)
  assert.deepEqual(readMark('8,5', 10), { mark: 8.5 })
  assert.deepEqual(readMark('10', 10), { mark: 10 })
})

test('changing the plan shows the total before and after', () => {
  const next = plan.map((part) => ({ ...part, points: { quizzes: 20, assignments: 10, mid: 30, final: 40 }[part.id]! }))
  const [sara] = comparePlans(plan, next, saraSoFar, ['sara'])
  assert.equal(resultText(sara.before), '49 of 60 so far')
  assert.equal(resultText(sara.after), '48.5 of 60 so far')
})

test('only the shown result is rounded, to one decimal', () => {
  const thirds = studentResult([{ id: 'quizzes', name: 'Quizzes', points: 100 }], [work('quizzes', 3, 2)], 'sara')
  assert.ok(Math.abs(thirds.total - 200 / 3) < 1e-9)
  assert.equal(shown(thirds.total), '66.7')
  assert.equal(shown(80.45), '80.5')
})

test('a term cannot be closed while a mark, a work or publishing is missing', () => {
  const students = [{ id: 'sara', name: 'Sara' }]
  const list = notFinished(plan, [{ ...work('quizzes', 10, 8), published: true }, work('assignments', 10)], students)
  assert.deepEqual(list, ['Mid exam has no work yet', 'Final exam has no work yet', 'assignments: Sara not marked', 'assignments is not published'])
  assert.deepEqual(notFinished([plan[0]], [{ ...work('quizzes', 10, 'Missed'), published: true }], students), [])
})
