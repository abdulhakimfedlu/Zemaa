/* DEMO ONLY, see link.ts. BACKEND: keep these paths, answers and checks. */
import { ApiError } from '../api/errors'
import { changeNow, peek } from '../api/store'
import { studentsWithoutLogin } from '../data/demo'
import { addDays, dayOf, today } from '../lib/format'
import { partResult, shown, studentResult } from '../lib/marks'
import type { Announcement, Database, Mark, Student, Work } from '../types'
import { endOtherSessions, endSession, hasOwnPassword, isOpenSession, isPassword, keepSession, savePassword, startSession, studentOf, usernameOf } from './accounts'

export type ErrorCode = 'log-in' | 'paused' | 'new-password' | 'not-found'

export class StudentError extends ApiError {
  code: ErrorCode
  constructor(code: ErrorCode, message: string) {
    super(message)
    this.code = code
  }
}

type Body = Record<string, unknown>

/* ---------- What one student may see ---------- */

const hasLeft = (db: Database, student: Student) => db.leftStudents.includes(student.id)

/** The subjects of the student's class. A student who left has no class, and so nothing new. */
const subjectsOf = (db: Database, student: Student) => (student.classId && !hasLeft(db, student) ? db.teaching.filter((item) => item.classId === student.classId) : [])

const teacherName = (db: Database, id?: string) => db.teachers.find((teacher) => teacher.id === id)?.name ?? ''

function isForStudent(student: Student, item: Announcement) {
  if (item.classIds) return !!student.classId && item.classIds.includes(student.classId) && (item.to ?? []).includes('Students')
  return item.audience === 'Everyone' || item.audience === 'All students'
}

const announcementsOf = (db: Database, student: Student) =>
  hasLeft(db, student) ? [] : db.announcements.filter((item) => isForStudent(student, item)).sort((a, b) => b.sentAt.localeCompare(a.sentAt))

function messagesOf(db: Database, student: Student) {
  const subjects = subjectsOf(db, student)
  const room = db.classes.find((item) => item.id === student.classId)
  return db.messages
    .flatMap((message) => {
      const item = subjects.find(({ id }) => id === message.room)
      const isHomeroom = subjects.length > 0 && message.room === `homeroom-${room?.id}`
      if (!item && !isHomeroom) return []
      return [{ id: message.id, from: 'teacher' as const, subject: item?.subject ?? 'Homeroom', teacher: teacherName(db, item?.teacherId ?? room?.homeroomTeacherId), title: message.title, text: message.text, dueOn: message.dueOn, file: message.file, at: message.sentAt, edited: !!message.editedAt, unread: !message.seenBy.includes(student.id), done: (db.studentDone[student.id] ?? []).includes(message.id) }]
    })
    .sort((a, b) => b.at.localeCompare(a.at))
}

/** School announcements, in the same shape as the messages of teachers. */
const newsOf = (db: Database, student: Student) =>
  announcementsOf(db, student).map((item) => ({ id: item.id, from: 'school' as const, subject: 'School', teacher: '', title: item.title, text: item.text ?? '', at: item.sentAt, edited: false, unread: !(db.studentRead[student.id] ?? []).includes(`opened|${item.id}`), done: false }))

const allMessages = (db: Database, student: Student) => [...messagesOf(db, student), ...newsOf(db, student)].sort((a, b) => b.at.localeCompare(a.at))

const markWords = (mark: Mark, max: number) => (mark === 'Missed' ? 'Missed: counts as 0' : mark === 'Excused' ? 'Excused: not counted' : `${mark} of ${max}`)

/** Only published marks. Nothing here may tell that an unpublished one exists. */
function newMarksOf(db: Database, student: Student) {
  const read = db.studentRead[student.id] ?? []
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
  if (!term) throw new StudentError('not-found', 'There is nothing here.')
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

function grades(db: Database, student: Student, termId: unknown) {
  const term = termFrom(db, termId)
  return {
    terms: termsOf(db),
    term: term.id,
    subjects: gradedSubjects(db, student, term.id).map((item) => ({ id: item.id, subject: item.subject, teacher: teacherName(db, item.teacherId), result: resultOf(db, student, item.id, term.id) })),
  }
}

function subjectGrades(db: Database, student: Student, termId: unknown, room: unknown) {
  const term = termFrom(db, termId)
  const item = gradedSubjects(db, student, term.id).find(({ id }) => id === room)
  if (!item) throw new StudentError('not-found', 'There is nothing here.')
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

function attendance(db: Database, student: Student, termId: unknown) {
  const term = termFrom(db, termId)
  // Until the undo time is over, the student sees what was there before the teacher saved.
  const open = Object.values(db.undo).filter((undo) => undo.until > Date.now())
  const isOpen = (record: { classId: string; date: string }) => record.classId === student.classId && db.undo[record.classId]?.date === record.date && open.includes(db.undo[record.classId])
  const records = [...db.attendance.filter((record) => !isOpen(record)), ...open.flatMap((undo) => undo.seen)]
    .filter((record) => record.studentId === student.id && record.date >= term.startsOn && record.date <= term.endsOn)
    .sort((a, b) => b.date.localeCompare(a.date))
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

/* ---------- Answers ---------- */

function me(db: Database, student: Student) {
  return {
    name: student.name,
    studentNumber: student.studentNumber,
    username: usernameOf(student),
    className: hasLeft(db, student) ? '' : (db.classes.find((item) => item.id === student.classId)?.name ?? ''),
    school: db.school.name,
    left: hasLeft(db, student),
    unread: allMessages(db, student).filter((message) => message.unread).length,
  }
}

/** Only what is new. */
function home(db: Database, student: Student) {
  const messages = messagesOf(db, student)
  const soon = dayOf(addDays(new Date(), 7))
  const latest = newsOf(db, student).at(0)
  return {
    left: hasLeft(db, student),
    unread: messages.filter((message) => message.unread),
    // Unread ones are listed above with their date.
    due: messages.filter((message) => !message.unread && !message.done && message.dueOn && message.dueOn >= today() && message.dueOn <= soon).sort((a, b) => a.dueOn!.localeCompare(b.dueOn!)),
    marks: newMarksOf(db, student).filter((mark) => !mark.read),
    news: latest?.unread ? [latest] : [],
  }
}

function notifications(db: Database, student: Student) {
  const read = db.studentRead[student.id] ?? []
  return [
    ...newMarksOf(db, student).map((mark) => ({ id: mark.id, text: mark.updated ? `${mark.subject}: your mark for ${mark.work} was updated` : `${mark.subject}: your mark for ${mark.work} is ready`, at: mark.at, to: `/grades/${mark.term}/${mark.room}`, read: mark.read })),
    ...messagesOf(db, student).map((message) => ({ id: `message|${message.id}`, text: `${message.subject}: ${message.title}`, at: message.at, to: `/messages/${message.id}`, read: !message.unread || read.includes(`message|${message.id}`) })),
    ...newsOf(db, student).map((item) => ({ id: `news|${item.id}`, text: item.title, at: item.at, to: `/messages/${item.id}`, read: !item.unread || read.includes(`news|${item.id}`) })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 30)
}

/* ---------- Log in ---------- */

const maxWrong = 5
const waitMs = 10 * 60 * 1000
const wrong = new Map<string, { count: number; until: number }>()

async function logIn(body: Body) {
  const username = String(body.username ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')
  const tries = wrong.get(username)
  if (tries && tries.until > Date.now()) throw new ApiError('Too many wrong tries. Wait 10 minutes and try again.')
  const student = peek((db) => db.students.find((item) => usernameOf(item) === username))
  if (!student || !(await isPassword(student.id, String(body.password ?? '')))) {
    const count = (tries && !tries.until ? tries.count : 0) + 1
    wrong.set(username, { count, until: count >= maxWrong ? Date.now() + waitMs : 0 })
    throw new ApiError('The username or password is wrong. Try again.')
  }
  wrong.delete(username)
  return { token: startSession(student.id) }
}

const remember = (student: Student, ids: string[]) => changeNow((db) => void (db.studentRead[student.id] = [...new Set([...(db.studentRead[student.id] ?? []), ...ids])]))

/** Opening a message marks it as read, and counts once for "Seen by" of the teacher. */
function openMessage(student: Student, id: unknown) {
  const message = peek((db) => allMessages(db, student)).find((item) => item.id === id)
  if (!message) throw new StudentError('not-found', 'This message was removed.')
  if (!message.unread) return
  if (message.from === 'school') return remember(student, [`opened|${message.id}`])
  changeNow((db) => void db.messages.find((item) => item.id === message.id && !item.seenBy.includes(student.id))?.seenBy.push(student.id))
}

function tickDone(student: Student, id: unknown, done: boolean) {
  const message = peek((db) => messagesOf(db, student)).find((item) => item.id === id && item.dueOn)
  if (!message) throw new StudentError('not-found', 'This message was removed.')
  changeNow((db) => {
    const others = (db.studentDone[student.id] ?? []).filter((item) => item !== message.id)
    db.studentDone[student.id] = done ? [...others, message.id] : others
  })
}

/** DEMO ONLY: opens the sample student while frontstudent has no log in page. */
function openSample(username: unknown) {
  const student = studentsWithoutLogin && peek((db) => db.students.find((item) => usernameOf(item) === username))
  if (!student) throw new ApiError('Log in first.')
  return { token: startSession(student.id, true) }
}

/** The student always comes from the log in. Nothing in `path` or `body` can choose another one. */
export async function answer(path: string, rawBody: unknown, token: string): Promise<unknown> {
  const body = (rawBody ?? {}) as Body
  if (path === 'login') return logIn(body)
  if (path === 'open-sample') return openSample(body.username)
  if (path === 'logout') return endSession(token)

  const studentId = studentOf(token)
  const student = peek((db) => db.students.find((item) => item.id === studentId))
  if (!student) throw new StudentError('log-in', 'Please log in again.')
  if (peek((db) => db.school.paused)) throw new StudentError('paused', "Your school's account is paused. Please ask your school.")
  if (path === 'touch') return keepSession(token)

  if (path === 'first-password' && !hasOwnPassword(student.id)) {
    await savePassword(student.id, body.newPassword)
    return endOtherSessions(student.id, token)
  }
  // Nothing else opens with the password from the login card.
  if (!hasOwnPassword(student.id) && !isOpenSession(token)) throw new StudentError('new-password', 'Choose your own password first.')

  switch (path) {
    case 'me':
      return peek((db) => me(db, student))
    case 'home':
      return peek((db) => home(db, student))
    case 'notifications':
      return peek((db) => notifications(db, student))
    case 'notifications/read': {
      const known = peek((db) => notifications(db, student)).map((item) => item.id)
      const ids = (Array.isArray(body.ids) ? body.ids : []).filter((id) => known.includes(id))
      return remember(student, ids)
    }
    case 'grades':
      return peek((db) => grades(db, student, body.term))
    case 'subject':
      return peek((db) => subjectGrades(db, student, body.term, body.subject))
    case 'subject/seen': {
      const seen = peek((db) => newMarksOf(db, student)).filter((mark) => !mark.read && mark.room === body.subject && mark.term === body.term)
      return seen.length > 0 ? remember(student, seen.map((mark) => mark.id)) : undefined
    }
    case 'attendance':
      return peek((db) => attendance(db, student, body.term))
    case 'messages':
      return peek((db) => allMessages(db, student))
    case 'messages/open':
      return openMessage(student, body.id)
    case 'messages/done':
      return tickDone(student, body.id, body.done === true)
    case 'password':
      if (!(await isPassword(student.id, String(body.password ?? '')))) throw new ApiError('This is not your password now.', { field: 'password' })
      await savePassword(student.id, body.newPassword)
      return endOtherSessions(student.id, token)
    default:
      throw new StudentError('not-found', 'There is nothing here.')
  }
}
