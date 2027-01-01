/*
 * DEMO ONLY, see link.ts. What may be known about ONE child. The student area and the
 * parent area both use this, so a parent always sees the same numbers as the child.
 */
import { addDays, dayOf, today } from '../lib/format'
import { partResult, shown, studentResult } from '../lib/marks'
import type { Announcement, Database, Mark, Student, Work } from '../types'
import { FamilyError } from './errors'

/** Who is looking: the student, or a parent. Each has an own list of what was read. */
export type Reader = { group: 'Students' | 'Parents'; read: string[] }

/* ---------- Messages and new marks ---------- */

export const hasLeft = (db: Database, student: Student) => db.leftStudents.includes(student.id)

/** The subjects of the student's class. A student who left has no class, and so nothing new. */
const subjectsOf = (db: Database, student: Student) => (student.classId && !hasLeft(db, student) ? db.teaching.filter((item) => item.classId === student.classId) : [])

export const teacherName = (db: Database, id?: string) => db.teachers.find((teacher) => teacher.id === id)?.name ?? ''

export const classNameOf = (db: Database, student: Student) => (hasLeft(db, student) ? '' : (db.classes.find((item) => item.id === student.classId)?.name ?? ''))

function isFor(student: Student, group: Reader['group'], item: Announcement) {
  if (item.classIds) return !!student.classId && item.classIds.includes(student.classId) && (item.to ?? []).includes(group)
  return item.audience === 'Everyone' || item.audience === `All ${group.toLowerCase()}`
}

const announcementsOf = (db: Database, student: Student, group: Reader['group']) =>
  hasLeft(db, student) ? [] : db.announcements.filter((item) => isFor(student, group, item)).sort((a, b) => b.sentAt.localeCompare(a.sentAt))

/** Messages of the child's teachers. `unread` is about the reader, not about the child. */
export function messagesOf(db: Database, student: Student, reader: Reader) {
  const subjects = subjectsOf(db, student)
  const room = db.classes.find((item) => item.id === student.classId)
  return db.messages
    .flatMap((message) => {
      const item = subjects.find(({ id }) => id === message.room)
      const isHomeroom = subjects.length > 0 && message.room === `homeroom-${room?.id}`
      if (!item && !isHomeroom) return []
      return [{ id: message.id, from: 'teacher' as const, subject: item?.subject ?? 'Homeroom', teacher: teacherName(db, item?.teacherId ?? room?.homeroomTeacherId), title: message.title, text: message.text, dueOn: message.dueOn, file: message.file, at: message.sentAt, edited: !!message.editedAt, unread: reader.group === 'Students' ? !message.seenBy.includes(student.id) : !reader.read.includes(`opened|${message.id}`) }]
    })
    .sort((a, b) => b.at.localeCompare(a.at))
}

/** School announcements, in the same shape as the messages of teachers. */
export const newsOf = (db: Database, student: Student, reader: Reader) =>
  announcementsOf(db, student, reader.group).map((item) => ({ id: item.id, from: 'school' as const, subject: 'School', teacher: '', title: item.title, text: item.text ?? '', at: item.sentAt, edited: false, unread: !reader.read.includes(`opened|${item.id}`) }))

export const allMessages = (db: Database, student: Student, reader: Reader) => [...messagesOf(db, student, reader), ...newsOf(db, student, reader)].sort((a, b) => b.at.localeCompare(a.at))

/** With a date in the next 7 days, the first one first. */
export function dueSoon<T extends { dueOn?: string }>(messages: T[]) {
  const last = dayOf(addDays(new Date(), 7))
  return messages.filter(({ dueOn }) => dueOn && dueOn >= today() && dueOn <= last).sort((a, b) => a.dueOn!.localeCompare(b.dueOn!))
}

const markWords = (mark: Mark, max: number) => (mark === 'Missed' ? 'Missed: counts as 0' : mark === 'Excused' ? 'Excused: not counted' : `${mark} of ${max}`)

/** Only published marks. Nothing here may tell that an unpublished one exists. */
export function newMarksOf(db: Database, student: Student, { read }: Reader) {
  return subjectsOf(db, student)
    .flatMap((item) =>
      db.terms.flatMap((term) => {
        const book = db.books[`${item.id}|${term.id}`]
        return (book?.works ?? []).flatMap((work) => {
          const mark = work.marks[student.id]
          if (!work.published || !work.publishedAt || mark === undefined) return []
          // The teacher can change a published mark, and then it is new again.
          const changes = book.history.filter((change) => change.studentId === student.id && change.work === work.name)
          const changedAt = changes.at(-1)?.at
          return [{ id: `mark|${item.id}|${term.id}|${work.id}|${changes.length}`, room: item.id, term: term.id, subject: item.subject, work: work.name, mark: markWords(mark, work.max), at: changedAt ?? work.publishedAt, updated: !!changedAt }]
        })
      }),
    )
    .map((item) => ({ ...item, read: read.includes(item.id) }))
    .sort((a, b) => b.at.localeCompare(a.at))
}

/* ---------- Grades ---------- */

/** The term of today first. */
function termsOf(db: Database) {
  const now = db.terms.findLast((term) => term.startsOn <= today()) ?? db.terms[0]
  return [now, ...db.terms.filter((term) => term !== now)].map(({ id, name }) => ({ id, name }))
}

function termFrom(db: Database, id: unknown) {
  const term = db.terms.find((item) => item.id === (id || termsOf(db)[0].id))
  if (!term) throw new FamilyError('not-found', 'There is nothing here.')
  return term
}

const publishedWorks = (db: Database, room: string, term: string) => (db.books[`${room}|${term}`]?.works ?? []).filter((work) => work.published)

/** Subjects of the class now, and older ones in which the student has published marks. */
const gradedSubjects = (db: Database, student: Student, term: string) => {
  const now = new Set(subjectsOf(db, student).map((item) => item.id))
  return db.teaching.filter((item) => now.has(item.id) || publishedWorks(db, item.id, term).some((work) => work.marks[student.id] !== undefined)).sort((a, b) => a.subject.localeCompare(b.subject))
}

/** Uses the same calculation as the teacher, with published works only. */
function resultOf(db: Database, student: Student, room: string, term: string) {
  const { parts, works } = db.books[`${room}|${term}`] ?? { parts: [], works: [] }
  const published = publishedWorks(db, room, term)
  const result = studentResult(parts, published, student.id)
  return { total: shown(result.total), outOf: result.outOf, final: result.complete && published.length === works.length }
}

export function grades(db: Database, student: Student, termId: unknown) {
  const term = termFrom(db, termId)
  return {
    terms: termsOf(db),
    term: term.id,
    subjects: gradedSubjects(db, student, term.id).map((item) => ({ id: item.id, subject: item.subject, teacher: teacherName(db, item.teacherId), result: resultOf(db, student, item.id, term.id) })),
  }
}

export function subjectGrades(db: Database, student: Student, termId: unknown, room: unknown) {
  const term = termFrom(db, termId)
  const item = gradedSubjects(db, student, term.id).find(({ id }) => id === room)
  if (!item) throw new FamilyError('not-found', 'There is nothing here.')
  const book = db.books[`${item.id}|${term.id}`]
  const published = publishedWorks(db, item.id, term.id)
  const updatedAt = (work: Work) => book?.history.filter((change) => change.studentId === student.id && change.work === work.name).at(-1)?.at

  return {
    id: item.id,
    subject: item.subject,
    teacher: teacherName(db, item.teacherId),
    term: { id: term.id, name: term.name },
    result: resultOf(db, student, item.id, term.id),
    parts: (book?.parts ?? []).map((part) => {
      const works = published.filter((work) => work.partId === part.id)
      const { points, complete } = partResult(part, works, student.id)
      return {
        id: part.id,
        name: part.name,
        outOf: part.points,
        points: points === undefined ? undefined : Number(shown(points)),
        words: points !== undefined ? '' : complete ? 'Excused: not counted' : 'Not marked yet',
        works: works.map((work) => {
          const mark = work.marks[student.id]
          return { id: work.id, name: work.name, mark: mark === undefined ? 'Not marked yet' : markWords(mark, work.max), updatedAt: updatedAt(work) }
        }),
      }
    }),
  }
}

/* ---------- Attendance ---------- */

/** Saved days, newest first. Until the undo time is over, the family sees what was there before the teacher saved. */
export function recordsOf(db: Database, student: Student) {
  const open = Object.values(db.undo).filter((undo) => undo.until > Date.now())
  const isOpen = (record: { classId: string; date: string }) => open.some((undo) => undo === db.undo[record.classId] && undo.date === record.date)
  return [...db.attendance.filter((record) => !isOpen(record)), ...open.flatMap((undo) => undo.seen)].filter((record) => record.studentId === student.id).sort((a, b) => b.date.localeCompare(a.date))
}

export function attendance(db: Database, student: Student, termId: unknown) {
  const term = termFrom(db, termId)
  const records = recordsOf(db, student).filter((record) => record.date >= term.startsOn && record.date <= term.endsOn)
  const days = (status: string) => records.filter((record) => record.status === status).length
  return {
    terms: termsOf(db),
    term: term.id,
    days: records.length,
    // Late counts as present.
    present: days('Present') + days('Late'),
    late: days('Late'),
    absent: days('Absent'),
    excused: days('Excused'),
    records: records.map(({ date, status }) => ({ date, status })),
    homeroomTeacher: teacherName(db, db.classes.find((room) => room.id === student.classId)?.homeroomTeacherId),
  }
}
