import { draftKeys } from '../lib/drafts'
import { markText, notFinished, planProblem, readMark } from '../lib/marks'
import type { Book, Database, Mark, MarksData, Part, Work } from '../types'
import { findTerm, me, ownRoom, roomsOf, studentsOf } from './access'
import { ApiError } from './errors'
import { change, newId, read } from './store'

/* BACKEND MUST CHECK every rule here again, and keep the history so that nobody can change it. */

const bookKey = (roomId: string, termId: string) => `${roomId}|${termId}`
const noBook = (): Book => ({ parts: [], works: [], history: [] })

export const bookOf = (db: Database, roomId: string, termId: string): Book => db.books[bookKey(roomId, termId)] ?? noBook()

/** `path` is the class and the term: "mathematics-9a|term-1". Without a term, it is the one now. */
export const getMarks = (path: string) =>
  read<MarksData>(
    (db) => {
      const [roomId, termId] = path.split('|')
      const room = ownRoom(db, roomId)
      const term = findTerm(db, termId)
      const { parts, works, history, closedAt } = bookOf(db, roomId, term.id)
      const nameOf = (id: string) => db.students.find((student) => student.id === id)?.name ?? ''
      return {
        terms: db.terms,
        term,
        subject: room.subject,
        parts,
        works,
        closedAt,
        students: studentsOf(db, room.classRoom.id).map(({ id, name, studentNumber }) => ({ id, name, studentNumber })),
        history: history.map((item) => ({ ...item, student: nameOf(item.studentId) })).reverse(),
        copyFrom: roomsOf(db, me(db)).flatMap((other) =>
          db.terms.flatMap((otherTerm) => {
            const plan = bookOf(db, other.id, otherTerm.id).parts
            if (plan.length === 0 || (other.id === roomId && otherTerm.id === term.id)) return []
            return [{ id: bookKey(other.id, otherTerm.id), label: `${other.classRoom.name}, ${other.subject}, ${otherTerm.name}`, parts: plan }]
          }),
        ),
      }
    },
    (data) => ({ ...data, parts: [], works: [], students: [], history: [] }),
  )

/** Finds an open book of this teacher. Nobody can change a closed term. */
function openBook(db: Database, roomId: string, termId: string) {
  const room = ownRoom(db, roomId)
  if (!room.subject) throw new ApiError('You do not teach a subject in this class.')
  const book = (db.books[bookKey(roomId, findTerm(db, termId).id)] ??= noBook())
  if (book.closedAt) throw new ApiError('This term is closed. Only the school can open it again.')
  return { room, book, students: studentsOf(db, room.classRoom.id) }
}

function findWork(book: Book, id: string): Work {
  const work = book.works.find((item) => item.id === id)
  if (!work) throw new ApiError('This work was removed.')
  return work
}

/** Students and their parents see this in their app. */
function tellFamilies(db: Database, studentIds: string[], text: string) {
  db.familyNotes.push({ id: newId(), studentIds, text, at: new Date().toISOString() })
}

/* ---------- The grading plan ---------- */

export const savePlan = (roomId: string, termId: string, parts: Part[]) =>
  change((db) => {
    const { book } = openBook(db, roomId, termId)
    const problem = planProblem(parts)
    if (problem) throw new ApiError(problem)
    if (book.works.some((work) => !parts.some((part) => part.id === work.partId))) throw new ApiError('A part with works in it cannot be removed.')
    book.parts = parts.map((part) => ({ ...part, name: part.name.trim() }))
  })

/* ---------- Works ---------- */

const maxProblem = (max: number) => (Number.isFinite(max) && max > 0 && max <= 1000 ? undefined : 'Write a number above 0, and 1000 at most.')

export const addWork = (roomId: string, termId: string, input: { partId: string; name: string; max: number }) =>
  change((db) => {
    const { book } = openBook(db, roomId, termId)
    const name = input.name.trim()
    if (!book.parts.some((part) => part.id === input.partId)) throw new ApiError('Choose a part of the plan.', { field: 'partId' })
    if (!name) throw new ApiError('Give the work a name.', { field: 'name' })
    if (book.works.some((work) => work.name.toLowerCase() === name.toLowerCase())) throw new ApiError('Another work has this name.', { field: 'name' })
    const problem = maxProblem(input.max)
    if (problem) throw new ApiError(problem, { field: 'max' })
    const work: Work = { id: newId(), partId: input.partId, name, max: input.max, published: false, marks: {} }
    book.works.push(work)
    return work.id
  })

/** Only a private work can be removed, because families may have seen the others. */
export const removeWork = (roomId: string, termId: string, workId: string) =>
  change((db) => {
    const { book } = openBook(db, roomId, termId)
    if (findWork(book, workId).published) throw new ApiError('A published work cannot be removed.')
    book.works = book.works.filter((work) => work.id !== workId)
  })

/* ---------- Marks ---------- */

/** Checks the mark again and puts it in its place. An empty text means "not marked". */
function setMark(work: Work, studentId: string, typed: string): Mark | undefined {
  const { mark, problem } = readMark(typed, work.max)
  if (problem) throw new ApiError(problem)
  if (mark === undefined) delete work.marks[studentId]
  else work.marks[studentId] = mark
  return mark
}

export type MarkPlace = { room: string; term: string; work: string; student: string }

/** Saves a mark of a private work. */
export const saveMark = ({ room, term, work: workId, student }: MarkPlace, typed: string) =>
  change((db) => {
    const { book, students } = openBook(db, room, term)
    const work = findWork(book, workId)
    if (work.published) throw new ApiError('This work is published. Write a reason to change a mark.')
    if (!students.some(({ id }) => id === student)) throw new ApiError('This student is not in your class.')
    setMark(work, student, typed)
  })

/** Changes a mark that families already saw. The old and new mark stay in the history. */
export const changePublishedMark = ({ room, term, work: workId, student }: MarkPlace, typed: string, reason: string) =>
  change((db) => {
    const { book, students, room: own } = openBook(db, room, term)
    const work = findWork(book, workId)
    if (!work.published) throw new ApiError('This work is not published yet.')
    if (!students.some(({ id }) => id === student)) throw new ApiError('This student is not in your class.')
    if (!reason.trim()) throw new ApiError('Write a reason for this change.')
    const from = markText(work.marks[student])
    const to = markText(setMark(work, student, typed))
    if (from === to) throw new ApiError('The mark is the same as before.')
    book.history.push({ id: newId(), studentId: student, work: work.name, from, to, reason: reason.trim(), by: me(db).name, at: new Date().toISOString() })
    tellFamilies(db, [student], `${own.subject}: the mark for ${work.name} was changed`)
  })

export const publishWork = (roomId: string, termId: string, workId: string) =>
  change((db) => {
    const { book, students, room } = openBook(db, roomId, termId)
    const work = findWork(book, workId)
    if (draftKeys(`mark|${roomId}|${termId}|${workId}|`).length > 0) throw new ApiError('Some marks are not saved yet. Open the work and check them first.')
    if (!students.some(({ id }) => work.marks[id] !== undefined)) throw new ApiError('Add marks before you publish.')
    if (work.published) return
    work.published = true
    work.publishedAt = new Date().toISOString()
    tellFamilies(db, students.map(({ id }) => id), `${room.subject}: marks for ${work.name} are ready`)
  })

export const closeTerm = (roomId: string, termId: string) =>
  change((db) => {
    const { book, students } = openBook(db, roomId, termId)
    if (book.parts.length === 0 || notFinished(book.parts, book.works, students).length > 0) throw new ApiError('Some marks are not finished yet.')
    book.closedAt = new Date().toISOString()
  })
