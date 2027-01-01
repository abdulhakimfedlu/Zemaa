/* DEMO ONLY, see family/link.ts. BACKEND: keep these paths, answers and checks. */
import { planHasChat } from '../api/access'
import { ApiError } from '../api/errors'
import { changeNow, isOffline, newId, peek } from '../api/store'
import { parentsWithoutLogin } from '../data/demo'
import { FamilyError } from '../family/errors'
import { allMessages, attendance, classNameOf, dueSoon, hasLeft, messagesOf, newMarksOf, newsOf, recordsOf, teacherName, type Reader } from '../family/records'
import { addDays, dayOf, firstName, formatDay, isSchoolDay, today } from '../lib/format'
import { reasonChoices, reasonState } from '../lib/reasons'
import type { AttendanceStatus, Database, Parent, Student } from '../types'
import { parentOf, startSession } from './sessions'

type Body = Record<string, unknown>

/* ---------- The checks ---------- */

/** A child together with the records of its own school. Nothing below looks into another school. */
type Own = { school: Database; student: Student; parent: Parent }

const schoolsOf = (db: Database) => [db, ...db.otherSchools]

/** Each school links its students to the parent's phone number by itself. */
const childrenOf = (db: Database, parentId: string): Own[] =>
  schoolsOf(db).flatMap((school) => {
    const parent = school.parents.find((item) => item.id === parentId)
    return (parent?.children ?? []).flatMap(({ studentId }) => {
      const student = school.students.find((item) => item.id === studentId)
      return student && parent ? [{ school, student, parent }] : []
    })
  })

/** Every question about a child comes through here. A child of someone else is refused, and so is one that does not exist. */
function ownChild(db: Database, parentId: string, id: unknown): Own {
  const own = childrenOf(db, parentId).find(({ student }) => student.id === id)
  if (!own) throw new FamilyError('not-yours', 'You cannot open this page.')
  if (own.school.school.paused) throw new FamilyError('paused', "This school's account is paused. Please ask the school.")
  return own
}

/** What a parent read is kept for each child, and never counts as the student's "Seen". */
const readKey = ({ parent, student }: Own) => `${parent.id}|${student.id}`
const readerOf = (own: Own): Reader => ({ group: 'Parents', read: own.school.parentRead[readKey(own)] ?? [] })

/* ---------- Answers ---------- */

/** The last message of each teacher that this parent did not see yet. Chats are about one child. */
function unreadChats({ school: db, student, parent }: Own) {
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

function me(db: Database, { id, name }: Parent) {
  return {
    id,
    name,
    children: childrenOf(db, id).map((own) => {
      const { school, student } = own
      const paused = !!school.school.paused
      return {
        id: student.id,
        name: student.name,
        className: classNameOf(school, student),
        school: school.school.name,
        phone: school.school.phone,
        paused,
        unreadMessages: paused ? 0 : allMessages(school, student, readerOf(own)).filter((message) => message.unread).length,
        unreadChats: paused ? 0 : unreadChats(own).length,
      }
    }),
  }
}

/** One line for each child. Nothing is said before the teacher saved, and the undo time ended. */
const todayOf = (db: Database, parentId: string) =>
  childrenOf(db, parentId).map(({ school, student }) => {
    const status = school.school.paused ? undefined : statusOn(school, student, today())
    return { child: student.id, status: status ?? (isSchoolDay(new Date()) ? ('Not taken' as const) : ('No school' as const)) }
  })

/** Only what is new, for one child. */
function home(own: Own) {
  const { school, student } = own
  const reader = readerOf(own)
  const messages = messagesOf(school, student, reader)
  return {
    left: hasLeft(school, student),
    marks: newMarksOf(school, student, reader).filter((mark) => !mark.read),
    messages: messages.filter((message) => message.unread),
    news: newsOf(school, student, reader).filter((message) => message.unread),
    // Unread ones are listed above with their date.
    due: dueSoon(messages.filter((message) => !message.unread)),
    chats: unreadChats(own),
  }
}

/* ---------- Absence ---------- */

/** What the family may know about one day. */
const statusOn = (school: Database, student: Student, date: string) => recordsOf(school, student).find((record) => record.date === date)?.status

/** The other parent sees the reason and its answer, but not the note. */
function reasonOn({ school, student, parent }: Own, date: string, status?: AttendanceStatus) {
  const found = school.reasons.find((item) => item.studentId === student.id && item.date === date)
  if (!found || (status !== 'Absent' && status !== 'Excused')) return undefined
  const mine = found.parentId === parent.id
  return { reason: found.reason, note: mine ? found.note : '', mine, state: reasonState(found, status) }
}

/**
 * Absences this parent was told about. One stays for the whole day. After that it stays until
 * the school answered the reason, for a week at most.
 */
function alerts(db: Database, parentId: string) {
  const weekAgo = dayOf(addDays(new Date(), -7))
  return childrenOf(db, parentId)
    .filter(({ school }) => !school.school.paused)
    .flatMap((own) => {
      const { school, student, parent } = own
      const days = new Set(school.notices.filter((notice) => notice.studentId === student.id && notice.parentId === parent.id && notice.kind === 'Absent' && notice.state !== 'Waiting' && notice.date >= weekAgo).map((notice) => notice.date))
      return [...days].flatMap((date) => {
        const status = statusOn(school, student, date)
        const reason = reasonOn(own, date, status)
        if (!status || (date !== today() && (status !== 'Absent' || reason?.state === 'Not accepted'))) return []
        return [{ child: student.id, date, status, reason }]
      })
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}

function attendanceOf(own: Own, term: unknown) {
  const data = attendance(own.school, own.student, term)
  return { ...data, records: data.records.map((record) => ({ ...record, reason: reasonOn(own, record.date, record.status) })) }
}

function absence(own: Own, date: unknown) {
  const status = typeof date === 'string' ? statusOn(own.school, own.student, date) : undefined
  return { date: String(date), status, reason: typeof date === 'string' ? reasonOn(own, date, status) : undefined }
}

/** The parent only tells why. The homeroom teacher decides what the attendance says. */
function sendReason(parentId: string, body: Body) {
  const note = String(body.note ?? '').trim()
  if (isOffline()) throw new ApiError('No internet. Nothing was sent. Try again.')
  if (!reasonChoices.includes(String(body.reason))) throw new ApiError('Choose a reason.', { field: 'reason' })
  if (body.reason === 'Other' && !note) throw new ApiError('Write a few words, so the teacher understands.', { field: 'note' })
  if (note.length > 300) throw new ApiError('Use 300 letters at most.', { field: 'note' })
  changeNow((db) => {
    const own = ownChild(db, parentId, body.child)
    const { status, reason } = absence(own, body.date)
    if (status !== 'Absent') throw new ApiError('Your child is not marked absent on this day.')
    if (reason) throw new ApiError('The school already has a reason for this day.')
    own.school.reasons.push({ id: newId(), studentId: own.student.id, parentId, date: String(body.date), reason: String(body.reason), note, at: new Date().toISOString() })
  })
}

/** What the school said about attendance, and the answers to this parent's reasons. */
function attendanceNews({ school, student, parent }: Own) {
  const isMine = (item: { studentId: string; parentId: string }) => item.studentId === student.id && item.parentId === parent.id
  const sent = school.notices.filter((notice) => isMine(notice) && notice.state !== 'Waiting')
  const has = (date: string, kind: string) => sent.some((notice) => notice.date === date && notice.kind === kind)
  const answered = school.reasons.filter((reason) => isMine(reason) && reason.answer)
  const words = { Absent: 'marked absent', Late: 'came late', Excused: 'excused', Correction: 'correction, was present' }

  return [
    ...sent
      // A correction takes the place of the absence, and "accepted" that of "excused".
      .filter((notice) => !(notice.kind === 'Absent' && has(notice.date, 'Correction')) && !(notice.kind === 'Excused' && answered.some((reason) => reason.date === notice.date && reason.answer === 'Accepted')))
      .map((notice) => ({ id: `notice|${notice.id}`, text: `${words[notice.kind]}, ${formatDay(notice.date)}`, at: notice.sentAt ?? '' })),
    ...answered.map((reason) => ({ id: `reason|${reason.id}|${reason.answer}`, text: `your reason was ${reason.answer === 'Accepted' ? 'accepted' : 'not accepted'}, ${formatDay(reason.date)}`, at: reason.answeredAt ?? '' })),
  ]
}

/* ---------- Notifications ---------- */

/** Of all children together, so each text starts with the name of the child. */
function notifications(db: Database, parentId: string) {
  return childrenOf(db, parentId)
    .filter(({ school }) => !school.school.paused)
    .flatMap((own) => {
      const { school, student } = own
      const reader = readerOf(own)
      const name = firstName(student.name)
      const wasRead = (id: string) => reader.read.includes(id)
      return [
        ...attendanceNews(own).map((item) => ({ ...item, text: `${name}: ${item.text}`, to: '/attendance', read: wasRead(item.id) })),
        ...newMarksOf(school, student, reader).map((mark) => ({ id: mark.id, text: `${name}: ${mark.updated ? 'updated' : 'new'} mark in ${mark.subject}, ${mark.work}`, at: mark.at, to: `/grades/${mark.term}/${mark.room}`, read: mark.read })),
        ...messagesOf(school, student, reader).map((message) => ({ id: `message|${message.id}`, text: `${name}: ${message.subject}, ${message.title}`, at: message.at, to: `/messages/${message.id}`, read: !message.unread || wasRead(`message|${message.id}`) })),
        ...newsOf(school, student, reader).map((item) => ({ id: `news|${item.id}`, text: `${name}: from the school, ${item.title}`, at: item.at, to: `/messages/${item.id}`, read: !item.unread || wasRead(`news|${item.id}`) })),
        ...unreadChats(own).map((chat) => ({ id: `chat|${chat.id}`, text: `${name}: ${chat.teacher} wrote to you`, at: chat.at, to: `/chat/${chat.teacherId}`, read: wasRead(`chat|${chat.id}`) })),
      ].map((item) => ({ ...item, id: `${student.id}~${item.id}`, to: `/${student.id}${item.to}` }))
    })
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 40)
}

function markRead(parentId: string, ids: unknown) {
  const known = new Set(peek((db) => notifications(db, parentId)).map((item) => item.id))
  changeNow((db) => {
    const children = childrenOf(db, parentId)
    for (const id of Array.isArray(ids) ? ids : []) {
      if (!known.has(id)) continue
      const [studentId, item] = (id as string).split('~')
      const own = children.find(({ student }) => student.id === studentId)
      if (own) own.school.parentRead[readKey(own)] = [...new Set([...readerOf(own).read, item])]
    }
  })
}

/* ---------- DEMO ONLY: choosing a sample parent in place of the log in ---------- */

const samples = (db: Database) =>
  db.parents.map((parent) => ({ id: parent.id, name: parent.name, children: childrenOf(db, parent.id).map(({ student }) => firstName(student.name)) }))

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
      return peek((db) => todayOf(db, parent.id))
    case 'alerts':
      return peek((db) => alerts(db, parent.id))
    case 'notifications':
      return peek((db) => notifications(db, parent.id))
    case 'notifications/read':
      return markRead(parent.id, body.ids)
    case 'home':
      return peek((db) => home(ownChild(db, parent.id, body.child)))
    case 'attendance':
      return peek((db) => attendanceOf(ownChild(db, parent.id, body.child), body.term))
    case 'absence':
      return peek((db) => absence(ownChild(db, parent.id, body.child), body.date))
    case 'reason/send':
      return sendReason(parent.id, body)
    default:
      throw new FamilyError('not-found', 'There is nothing here.')
  }
}
