/* DEMO ONLY: DELETE WITH THE DEMO PREVIEW PAGE. Shows what a student or parent would receive. */
import { draftKeys, setDraft } from '../lib/drafts'
import { studentResult } from '../lib/marks'
import type { ChatMessage, ClassMessage, Database, Mark, Notice, Result, SchoolPlan } from '../types'
import { me, parentsOf, planHasChat, roomsOf, studentsOf } from './access'
import { isQuiet, noQuietHours } from './chatApi'
import { cardPassword } from '../data/demo'
import { usernameOf } from '../student/accounts'
import { ApiError } from './errors'
import { bookOf } from './marksApi'
import { changeNow, forgetEverything, newId, read } from './store'

export type DemoData = {
  teachers: { id: string; name: string }[]
  teacherId: string
  plan: SchoolPlan
  offline: boolean
  paused: boolean
  waiting: number
  closed: { id: string; label: string }[]
  classes: { id: string; name: string }[]
  /** What the student types in frontstudent. */
  students: { id: string; label: string; username: string; password: string; parents: { id: string; label: string }[] }[]
}

export const getDemo = () =>
  read<DemoData>((db) => {
    const rooms = roomsOf(db, me(db))
    const classes = [...new Map(rooms.map(({ classRoom }) => [classRoom.id, classRoom])).values()]
    return {
      teachers: db.teachers.map(({ id, name }) => ({ id, name })),
      teacherId: me(db).id,
      plan: db.school.plan,
      offline: db.pretendOffline,
      paused: !!db.school.paused,
      waiting: db.notices.filter((notice) => notice.state === 'Waiting').length,
      classes: db.classes.map(({ id, name }) => ({ id, name })),
      closed: rooms.flatMap((room) =>
        db.terms.filter((term) => bookOf(db, room.id, term.id).closedAt).map((term) => ({ id: `${room.id}|${term.id}`, label: `${room.subject}, ${room.classRoom.name}, ${term.name}` })),
      ),
      students: classes.flatMap((item) =>
        studentsOf(db, item.id).map((student) => ({
          id: student.id,
          label: `${student.name}, ${item.name}`,
          username: usernameOf(student),
          password: student.id in db.studentAccounts ? '' : cardPassword,
          parents: parentsOf(db, student.id).map((parent) => ({ id: parent.id, label: `${parent.name}, ${parent.relationship.toLowerCase()}` })),
        })),
      ),
    }
  })

export type FamilyData = {
  name: string
  marks: { id: string; subject: string; teacher: string; result: Result; works: { id: string; name: string; max: number; mark?: Mark }[] }[]
  messages: (ClassMessage & { subject: string; teacher: string; seen: boolean })[]
  notes: { id: string; text: string; at: string }[]
  sms: { id: string; text: string; at: string; state: Notice['state'] }[]
  chatAllowed: boolean
  chat: ChatMessage[]
}

/** `path` is the student and the parent: "student-1|parent-1". The student alone: "student-1|". */
export const getFamily = (path: string) =>
  read<FamilyData>((db) => {
    const [studentId, parentId] = path.split('|')
    const student = db.students.find((item) => item.id === studentId)!
    const subjects = db.teaching.filter((item) => item.classId === student.classId)
    const teacherOf = (id: string) => db.teachers.find((teacher) => teacher.id === id)?.name ?? ''
    const sent = db.notices.filter((notice) => notice.parentId === parentId && notice.studentId === studentId && notice.state !== 'Waiting')

    return {
      name: student.name,
      marks: subjects.flatMap((item) =>
        db.terms.flatMap((term) => {
          const { parts, works } = bookOf(db, item.id, term.id)
          // Only published works leave the teacher's page.
          const published = works.filter((work) => work.published)
          if (published.length === 0) return []
          const result = studentResult(parts, published, studentId)
          return [{
            id: `${item.id}|${term.id}`,
            subject: `${item.subject}, ${term.name}`,
            teacher: teacherOf(item.teacherId),
            result: { ...result, complete: result.complete && published.length === works.length },
            works: published.map(({ id, name, max, marks }) => ({ id, name, max, mark: marks[studentId] })),
          }]
        }),
      ),
      messages: db.messages
        .flatMap((message) => {
          const item = subjects.find(({ id }) => id === message.room)
          const led = db.classes.find((room) => message.room === `homeroom-${room.id}` && room.id === student.classId)
          if (!item && !led) return []
          return [{ ...message, subject: item?.subject ?? 'Homeroom', teacher: teacherOf(item?.teacherId ?? led?.homeroomTeacherId ?? ''), seen: message.seenBy.includes(studentId) }]
        })
        .sort((a, b) => b.sentAt.localeCompare(a.sentAt)),
      notes: [
        ...db.familyNotes.filter((note) => note.studentIds.includes(studentId)).map(({ id, text, at }) => ({ id, text, at })),
        ...sent.map(({ id, text, sentAt }) => ({ id, text, at: sentAt! })),
      ].sort((a, b) => b.at.localeCompare(a.at)),
      sms: sent.filter((notice) => notice.sms).map(({ id, text, sentAt, state }) => ({ id, text, at: sentAt!, state })).reverse(),
      chatAllowed: planHasChat(db),
      // Chats with the teacher who is open now. Messages that failed never reached the parent.
      chat: db.chats.find((chat) => chat.teacherId === me(db).id && chat.parentId === parentId && chat.studentId === studentId)?.messages.filter((message) => message.state !== 'Failed') ?? [],
    }
  })

/* ---------- As the student or parent ---------- */

const findChat = (db: Database, parentId: string, studentId: string) => db.chats.find((chat) => chat.teacherId === me(db).id && chat.parentId === parentId && chat.studentId === studentId)

export const replyAsParent = (parentId: string, studentId: string, text: string) =>
  changeNow((db) => {
    if (!text.trim()) throw new ApiError('Write a message first.')
    let chat = findChat(db, parentId, studentId)
    if (!chat) db.chats.push((chat = { teacherId: me(db).id, parentId, studentId, messages: [] }))
    const quiet = isQuiet(db.quietHours[me(db).id] ?? noQuietHours, new Date())
    chat.messages.push({ id: newId(), from: 'parent', text: text.trim(), at: new Date().toISOString(), state: 'Sent', quiet })
  })

export const seeAsParent = (parentId: string, studentId: string) =>
  changeNow((db) => {
    for (const message of findChat(db, parentId, studentId)?.messages ?? []) if (message.from === 'teacher' && message.state === 'Sent') message.state = 'Seen'
  })

export const openAsStudent = (messageId: string, studentId: string) =>
  changeNow((db) => {
    const message = db.messages.find((item) => item.id === messageId)
    if (message && !message.seenBy.includes(studentId)) message.seenBy.push(studentId)
  })

/* ---------- As the school ---------- */

export const setPlan = (plan: SchoolPlan) => changeNow((db) => void (db.school.plan = plan))

export const setPretendOffline = (off: boolean) => changeNow((db) => void (db.pretendOffline = off))

/** As the school's admin would. `audience` is "Everyone", "All students", "All parents", "All teachers" or a class. */
export const sendAnnouncement = (title: string, audience: string) =>
  changeNow((db) => {
    const room = db.classes.find((item) => item.id === audience)
    const chosen = room ? { audience: 'Chosen classes', classIds: [room.id], to: ['Students' as const, 'Parents' as const] } : { audience }
    db.announcements.push({ id: newId(), title: title.trim(), sentAt: new Date().toISOString(), ...chosen })
  })

export const setPaused = (paused: boolean) => changeNow((db) => void (db.school.paused = paused))

/** As the school would. The parent sees nothing of this child any more, and gets nothing that still waits. */
export const removeLink = (parentId: string, studentId: string) =>
  changeNow((db) => {
    const parent = db.parents.find((item) => item.id === parentId)
    if (parent) parent.children = parent.children.filter((child) => child.studentId !== studentId)
    db.notices = db.notices.filter((notice) => notice.parentId !== parentId || notice.studentId !== studentId || notice.state !== 'Waiting')
  })

/** The student logs in with the card again, and chooses a new password. */
export const newLoginCard = (studentId: string) => changeNow((db) => void delete db.studentAccounts[studentId])

export const reopenTerm = (id: string) => changeNow((db) => void delete db.books[id]?.closedAt)

export function startAgain() {
  for (const key of draftKeys()) setDraft(key, null)
  forgetEverything()
}
