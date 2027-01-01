/* DEMO ONLY, see link.ts. BACKEND: keep these paths, answers and checks. */
import { ApiError } from '../api/errors'
import { changeNow, peek } from '../api/store'
import { addDays, dayOf, today } from '../lib/format'
import type { Announcement, Database, Mark, Student } from '../types'
import { endOtherSessions, endSession, hasOwnPassword, isPassword, keepSession, savePassword, startSession, studentOf, usernameOf } from './accounts'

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
      return [{ id: message.id, subject: item?.subject ?? 'Homeroom', teacher: teacherName(db, item?.teacherId ?? room?.homeroomTeacherId), title: message.title, dueOn: message.dueOn, at: message.sentAt, unread: !message.seenBy.includes(student.id) }]
    })
    .sort((a, b) => b.at.localeCompare(a.at))
}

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
          return [{ id: `mark|${item.id}|${term.id}|${work.id}|${changes.length}`, subject: item.subject, work: work.name, mark: markWords(mark, work.max), at: changedAt ?? work.publishedAt, updated: !!changedAt }]
        })
      }),
    )
    .map((item) => ({ ...item, read: read.includes(item.id) }))
    .sort((a, b) => b.at.localeCompare(a.at))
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
  }
}

/** Only what is new. */
function home(db: Database, student: Student) {
  const messages = messagesOf(db, student)
  const soon = dayOf(addDays(new Date(), 7))
  const recent = dayOf(addDays(new Date(), -14))
  const announcement = announcementsOf(db, student).find((item) => item.sentAt >= recent)
  return {
    ...me(db, student),
    unread: messages.filter((message) => message.unread),
    // Unread ones are listed above with their date.
    due: messages.filter((message) => !message.unread && message.dueOn && message.dueOn >= today() && message.dueOn <= soon).sort((a, b) => a.dueOn!.localeCompare(b.dueOn!)),
    marks: newMarksOf(db, student).filter((mark) => !mark.read),
    announcement: announcement && { id: announcement.id, title: announcement.title, text: announcement.text, at: announcement.sentAt },
  }
}

function notifications(db: Database, student: Student) {
  const read = db.studentRead[student.id] ?? []
  return [
    ...newMarksOf(db, student).map((mark) => ({ id: mark.id, text: mark.updated ? `${mark.subject}: your mark for ${mark.work} was updated` : `${mark.subject}: your mark for ${mark.work} is ready`, at: mark.at, to: '/grades', read: mark.read })),
    ...messagesOf(db, student).map((message) => ({ id: `message|${message.id}`, text: `${message.subject}: ${message.title}`, at: message.at, to: '/messages', read: !message.unread || read.includes(`message|${message.id}`) })),
    ...announcementsOf(db, student).map((item) => ({ id: `news|${item.id}`, text: item.title, at: item.sentAt, to: '/messages', read: read.includes(`news|${item.id}`) })),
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

/** The student always comes from the log in. Nothing in `path` or `body` can choose another one. */
export async function answer(path: string, rawBody: unknown, token: string): Promise<unknown> {
  const body = (rawBody ?? {}) as Body
  if (path === 'login') return logIn(body)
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
  if (!hasOwnPassword(student.id)) throw new StudentError('new-password', 'Choose your own password first.')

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
      return changeNow((db) => void (db.studentRead[student.id] = [...new Set([...(db.studentRead[student.id] ?? []), ...ids])]))
    }
    case 'password':
      if (!(await isPassword(student.id, String(body.password ?? '')))) throw new ApiError('This is not your password now.', { field: 'password' })
      await savePassword(student.id, body.newPassword)
      return endOtherSessions(student.id, token)
    default:
      throw new StudentError('not-found', 'There is nothing here.')
  }
}
