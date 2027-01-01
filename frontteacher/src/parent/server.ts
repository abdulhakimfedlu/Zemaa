/* DEMO ONLY, see family/link.ts. BACKEND: keep these paths, answers and checks. */
import { planHasChat } from '../api/access'
import { ApiError } from '../api/errors'
import { changeNow, peek } from '../api/store'
import { parentsWithoutLogin } from '../data/demo'
import { FamilyError } from '../family/errors'
import { allMessages, classNameOf, dueSoon, hasLeft, messagesOf, newMarksOf, newsOf, recordsOf, teacherName, type Reader } from '../family/records'
import { firstName, isSchoolDay, today } from '../lib/format'
import type { Database, Parent, Student } from '../types'
import { parentOf, startSession } from './sessions'

type Body = Record<string, unknown>

/* ---------- The checks ---------- */

/** Every question about a child comes through here. A child of someone else is refused, and so is one that does not exist. */
function ownChild(db: Database, parent: Parent, id: unknown): Student {
  const student = parent.children.some((child) => child.studentId === id) && db.students.find((item) => item.id === id)
  if (!student) throw new FamilyError('not-yours', 'You cannot open this page.')
  if (db.school.paused) throw new FamilyError('paused', "This school's account is paused. Please ask the school.")
  return student
}

const childrenOf = (db: Database, parent: Parent) => parent.children.flatMap(({ studentId }) => db.students.find((item) => item.id === studentId) ?? [])

/** What a parent read is kept for each child, and never counts as the student's "Seen". */
const readKey = (parent: Parent, student: Student) => `${parent.id}|${student.id}`
const readerOf = (db: Database, parent: Parent, student: Student): Reader => ({ group: 'Parents', read: db.parentRead[readKey(parent, student)] ?? [] })

/* ---------- Answers ---------- */

/** The last message of each teacher that this parent did not see yet. Chats are about one child. */
function unreadChats(db: Database, parent: Parent, student: Student) {
  if (!planHasChat(db)) return []
  return db.chats
    .filter((chat) => chat.parentId === parent.id && chat.studentId === student.id)
    .flatMap((chat) => {
      const last = chat.messages.filter((message) => message.from === 'teacher' && message.state === 'Sent').at(-1)
      if (!last) return []
      const subjects = db.teaching.filter((item) => item.teacherId === chat.teacherId && item.classId === student.classId).map((item) => item.subject)
      return [{ id: last.id, teacherId: chat.teacherId, teacher: teacherName(db, chat.teacherId), subject: subjects.join(', '), text: last.text, at: last.at }]
    })
    .sort((a, b) => b.at.localeCompare(a.at))
}

function me(db: Database, parent: Parent) {
  return {
    id: parent.id,
    name: parent.name,
    children: childrenOf(db, parent).map((student) => {
      const paused = !!db.school.paused
      return {
        id: student.id,
        name: student.name,
        className: classNameOf(db, student),
        school: db.school.name,
        paused,
        unreadMessages: paused ? 0 : allMessages(db, student, readerOf(db, parent, student)).filter((message) => message.unread).length,
        unreadChats: paused ? 0 : unreadChats(db, parent, student).length,
      }
    }),
  }
}

/** One line for each child. Nothing is said before the teacher saved, and the undo time ended. */
const todayOf = (db: Database, parent: Parent) =>
  childrenOf(db, parent).map((student) => {
    const status = db.school.paused ? undefined : recordsOf(db, student).find((record) => record.date === today())?.status
    return { child: student.id, status: status ?? (isSchoolDay(new Date()) ? ('Not taken' as const) : ('No school' as const)) }
  })

/** Only what is new, for one child. */
function home(db: Database, parent: Parent, student: Student) {
  const reader = readerOf(db, parent, student)
  const messages = messagesOf(db, student, reader)
  return {
    left: hasLeft(db, student),
    marks: newMarksOf(db, student, reader).filter((mark) => !mark.read),
    messages: messages.filter((message) => message.unread),
    news: newsOf(db, student, reader).filter((message) => message.unread),
    // Unread ones are listed above with their date.
    due: dueSoon(messages.filter((message) => !message.unread)),
    chats: unreadChats(db, parent, student),
  }
}

/** Of all children together, so each text starts with the name of the child. */
function notifications(db: Database, parent: Parent) {
  if (db.school.paused) return []
  return childrenOf(db, parent)
    .flatMap((student) => {
      const reader = readerOf(db, parent, student)
      const name = firstName(student.name)
      const wasRead = (id: string) => reader.read.includes(id)
      return [
        ...newMarksOf(db, student, reader).map((mark) => ({ id: mark.id, text: `${name}: ${mark.updated ? 'updated' : 'new'} mark in ${mark.subject}, ${mark.work}`, at: mark.at, to: `/grades/${mark.term}/${mark.room}`, read: mark.read })),
        ...messagesOf(db, student, reader).map((message) => ({ id: `message|${message.id}`, text: `${name}: ${message.subject}, ${message.title}`, at: message.at, to: `/messages/${message.id}`, read: !message.unread || wasRead(`message|${message.id}`) })),
        ...newsOf(db, student, reader).map((item) => ({ id: `news|${item.id}`, text: `${name}: from the school, ${item.title}`, at: item.at, to: `/messages/${item.id}`, read: !item.unread || wasRead(`news|${item.id}`) })),
        ...unreadChats(db, parent, student).map((chat) => ({ id: `chat|${chat.id}`, text: `${name}: ${chat.teacher} wrote to you`, at: chat.at, to: `/chat/${chat.teacherId}`, read: wasRead(`chat|${chat.id}`) })),
      ].map((item) => ({ ...item, id: `${student.id}~${item.id}`, to: `/${student.id}${item.to}` }))
    })
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 40)
}

function markRead(parent: Parent, ids: unknown) {
  const known = new Set(peek((db) => notifications(db, parent)).map((item) => item.id))
  changeNow((db) => {
    for (const id of Array.isArray(ids) ? ids : []) {
      if (!known.has(id)) continue
      const [studentId, item] = (id as string).split('~')
      const key = `${parent.id}|${studentId}`
      db.parentRead[key] = [...new Set([...(db.parentRead[key] ?? []), item])]
    }
  })
}

/* ---------- DEMO ONLY: choosing a sample parent in place of the log in ---------- */

const samples = (db: Database) =>
  db.parents.map((parent) => ({ id: parent.id, name: parent.name, children: childrenOf(db, parent).map((student) => firstName(student.name)) }))

function openSample(id: unknown) {
  const parent = parentsWithoutLogin && peek((db) => db.parents.find((item) => item.id === id))
  if (!parent) throw new ApiError('Log in first.')
  return { token: startSession(parent.id) }
}

/** The parent always comes from the token. `body.child` is only a wish, and ownChild checks it. */
export async function answer(path: string, rawBody: unknown, token: string): Promise<unknown> {
  const body = (rawBody ?? {}) as Body
  if (path === 'sample-parents') return parentsWithoutLogin ? peek(samples) : []
  if (path === 'open-sample') return openSample(body.parent)

  const parentId = parentOf(token)
  const parent = peek((db) => db.parents.find((item) => item.id === parentId))
  if (!parent) throw new FamilyError('log-in', 'Please log in again.')

  switch (path) {
    case 'me':
      return peek((db) => me(db, parent))
    case 'today':
      return peek((db) => todayOf(db, parent))
    case 'notifications':
      return peek((db) => notifications(db, parent))
    case 'notifications/read':
      return markRead(parent, body.ids)
    case 'home':
      return peek((db) => home(db, parent, ownChild(db, parent, body.child)))
    default:
      throw new FamilyError('not-found', 'There is nothing here.')
  }
}
