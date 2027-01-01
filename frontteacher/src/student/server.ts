/* DEMO ONLY, see family/link.ts. BACKEND: keep these paths, answers and checks. */
import { ApiError } from '../api/errors'
import { changeNow, peek } from '../api/store'
import { studentsWithoutLogin } from '../data/demo'
import { FamilyError } from '../family/errors'
import { allMessages, attendance, classNameOf, dueSoon, grades, hasLeft, messagesOf, newMarksOf, newsOf, subjectGrades, type Reader } from '../family/records'
import type { Database, Student } from '../types'
import { endOtherSessions, endSession, hasOwnPassword, isOpenSession, isPassword, keepSession, savePassword, startSession, studentOf, usernameOf } from './accounts'

type Body = Record<string, unknown>

const readerOf = (db: Database, student: Student): Reader => ({ group: 'Students', read: db.studentRead[student.id] ?? [] })

/** With the student's own ticks. */
const withDone = <T extends { id: string }>(db: Database, student: Student, messages: T[]) => messages.map((message) => ({ ...message, done: (db.studentDone[student.id] ?? []).includes(message.id) }))

const messagesFor = (db: Database, student: Student) => withDone(db, student, allMessages(db, student, readerOf(db, student)))

/* ---------- Answers ---------- */

function me(db: Database, student: Student) {
  return {
    name: student.name,
    studentNumber: student.studentNumber,
    username: usernameOf(student),
    className: classNameOf(db, student),
    school: db.school.name,
    left: hasLeft(db, student),
    unread: messagesFor(db, student).filter((message) => message.unread).length,
  }
}

/** Only what is new. */
function home(db: Database, student: Student) {
  const reader = readerOf(db, student)
  const messages = withDone(db, student, messagesOf(db, student, reader))
  const latest = newsOf(db, student, reader).at(0)
  return {
    left: hasLeft(db, student),
    unread: messages.filter((message) => message.unread),
    // Unread ones are listed above with their date.
    due: dueSoon(messages.filter((message) => !message.unread && !message.done)),
    marks: newMarksOf(db, student, reader).filter((mark) => !mark.read),
    news: latest?.unread ? withDone(db, student, [latest]) : [],
  }
}

function notifications(db: Database, student: Student) {
  const reader = readerOf(db, student)
  const { read } = reader
  return [
    ...newMarksOf(db, student, reader).map((mark) => ({ id: mark.id, text: mark.updated ? `${mark.subject}: your mark for ${mark.work} was updated` : `${mark.subject}: your mark for ${mark.work} is ready`, at: mark.at, to: `/grades/${mark.term}/${mark.room}`, read: mark.read })),
    ...messagesOf(db, student, reader).map((message) => ({ id: `message|${message.id}`, text: `${message.subject}: ${message.title}`, at: message.at, to: `/messages/${message.id}`, read: !message.unread || read.includes(`message|${message.id}`) })),
    ...newsOf(db, student, reader).map((item) => ({ id: `news|${item.id}`, text: item.title, at: item.at, to: `/messages/${item.id}`, read: !item.unread || read.includes(`news|${item.id}`) })),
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
  const message = peek((db) => messagesFor(db, student)).find((item) => item.id === id)
  if (!message) throw new FamilyError('not-found', 'This message was removed.')
  if (!message.unread) return
  if (message.from === 'school') return remember(student, [`opened|${message.id}`])
  changeNow((db) => void db.messages.find((item) => item.id === message.id && !item.seenBy.includes(student.id))?.seenBy.push(student.id))
}

function tickDone(student: Student, id: unknown, done: boolean) {
  const message = peek((db) => messagesOf(db, student, readerOf(db, student))).find((item) => item.id === id && item.dueOn)
  if (!message) throw new FamilyError('not-found', 'This message was removed.')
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
  if (!student) throw new FamilyError('log-in', 'Please log in again.')
  if (peek((db) => db.school.paused)) throw new FamilyError('paused', "Your school's account is paused. Please ask your school.")
  if (path === 'touch') return keepSession(token)

  if (path === 'first-password' && !hasOwnPassword(student.id)) {
    await savePassword(student.id, body.newPassword)
    return endOtherSessions(student.id, token)
  }
  // Nothing else opens with the password from the login card.
  if (!hasOwnPassword(student.id) && !isOpenSession(token)) throw new FamilyError('new-password', 'Choose your own password first.')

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
      const seen = peek((db) => newMarksOf(db, student, readerOf(db, student))).filter((mark) => !mark.read && mark.room === body.subject && mark.term === body.term)
      return seen.length > 0 ? remember(student, seen.map((mark) => mark.id)) : undefined
    }
    case 'attendance':
      return peek((db) => attendance(db, student, body.term))
    case 'messages':
      return peek((db) => messagesFor(db, student))
    case 'messages/open':
      return openMessage(student, body.id)
    case 'messages/done':
      return tickDone(student, body.id, body.done === true)
    case 'password':
      if (!(await isPassword(student.id, String(body.password ?? '')))) throw new ApiError('This is not your password now.', { field: 'password' })
      await savePassword(student.id, body.newPassword)
      return endOtherSessions(student.id, token)
    default:
      throw new FamilyError('not-found', 'There is nothing here.')
  }
}
