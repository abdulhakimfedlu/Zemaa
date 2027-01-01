import { setTeacher } from '../lib/session'
import { studentResult } from '../lib/marks'
import { addDays, count, dayOf, isSchoolDay, today } from '../lib/format'
import type { Attendance, Database, HomeData, Me, Notification, Room, RoomData, Student, StudentData, Todo } from '../types'
import { currentTerm, me, ownRoom, ownStudent, parentsOf, planHasChat, roomsOf, shownRoom, studentsOf, type OwnRoom } from './access'
import { chatId, chatTitle, noQuietHours, unreadChats } from './chatApi'
import { ApiError } from './errors'
import { bookOf } from './marksApi'
import { change, peek, read } from './store'

/* ---------- Log in and account ---------- */

const pause = () => new Promise((resolve) => setTimeout(resolve, 250))
const phoneKey = (value: string) => value.replace(/\D/g, '').slice(-9)
const findByPhone = (phone: string) => peek((db) => db.teachers.find((teacher) => phoneKey(teacher.phone) === phoneKey(phone)))

/** NOT SECURE, PREVIEW ONLY: any password works. BACKEND: check it, limit wrong tries and start a session. */
export async function logIn(phone: string, password: string) {
  await pause()
  const teacher = findByPhone(phone)
  if (!teacher || !password) throw new ApiError('The phone number or password is wrong.')
  setTeacher(teacher.id)
}

export const logOut = () => setTeacher(null)

/* SIMULATED: kept in memory, and shown on the page because no SMS is sent. */
let sentCode = ''

/** BACKEND: send the code by SMS, never return it, and answer the same for every number. */
export async function requestCode(phone: string): Promise<string> {
  await pause()
  sentCode = findByPhone(phone) ? String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0') : ''
  return sentCode
}

/** PREVIEW: checks the code, but no password is kept. */
export async function resetPassword(code: string) {
  await pause()
  if (!sentCode || code.trim() !== sentCode) throw new ApiError('The code is wrong or too old. Check it, or ask for a new one.', { field: 'code' })
  sentCode = ''
}

/** PREVIEW: nothing is kept. BACKEND: check the old password and log out the other phones. */
export const changePassword = () => change(() => {})

export const getMe = () =>
  read<Me>((db) => {
    const teacher = me(db)
    return { ...teacher, school: db.school.name, quietHours: db.quietHours[teacher.id] ?? noQuietHours, unreadChats: unreadChats(db).length }
  })

/* ---------- Pages ---------- */

const recordsOf = (db: Database, student: Student) => db.attendance.filter((item) => item.studentId === student.id).sort((a, b) => b.date.localeCompare(a.date))

function attendanceOf(db: Database, student: Student): Attendance {
  const records = recordsOf(db, student)
  const days = (status: string) => records.filter((item) => item.status === status).length
  return { days: records.length, present: days('Present'), absent: days('Absent'), late: days('Late'), excused: days('Excused') }
}

function studentRow(db: Database, room: OwnRoom, student: Student) {
  const { parts, works } = bookOf(db, room.id, currentTerm(db).id)
  return { id: student.id, name: student.name, studentNumber: student.studentNumber, attendance: attendanceOf(db, student), result: studentResult(parts, works, student.id) }
}

function todos(db: Database): Todo[] {
  const teacher = me(db)
  const rooms = roomsOf(db, teacher)
  const list: Todo[] = []

  if (isSchoolDay(new Date())) {
    for (const item of db.classes.filter((room) => room.homeroomTeacherId === teacher.id)) {
      const students = studentsOf(db, item.id).length
      if (students === 0 || db.attendance.some((record) => record.classId === item.id && record.date === today())) continue
      const room = rooms.find(({ classRoom }) => classRoom.id === item.id)!
      list.push({ id: `attendance-${item.id}`, kind: 'attendance', title: 'Attendance not taken', detail: `${item.name}, ${count(students, 'student')}`, to: `/classes/${room.id}/attendance`, action: 'Take attendance' })
    }
  }

  const unread = unreadChats(db)
  if (unread.length > 0) {
    const names = unread.map((chat) => db.parents.find((parent) => parent.id === chat.parentId)?.name)
    list.push({ id: 'chat', kind: 'chat', title: 'Unread messages from parents', detail: names.join(', '), to: unread.length === 1 ? `/chat/${chatId(unread[0].parentId, unread[0].studentId)}` : '/chat', action: 'Read' })
  }

  const term = currentTerm(db).id
  for (const room of rooms) {
    const { works, closedAt } = bookOf(db, room.id, term)
    for (const work of closedAt ? [] : works) {
      if (work.published || Object.keys(work.marks).length === 0) continue
      list.push({ id: `marks-${room.id}-${work.id}`, kind: 'marks', title: 'Marks not published', detail: `${work.name}, ${room.classRoom.name}, ${room.subject}`, to: `/classes/${room.id}/marks/${term}/${work.id}`, action: 'Open marks' })
    }
  }
  return list
}

export const getHome = () =>
  read<HomeData>(
    (db) => ({ name: me(db).name, todos: todos(db), rooms: roomsOf(db, me(db)).map((room) => shownRoom(db, room)) }),
    (data) => ({ ...data, todos: [], rooms: [] }),
  )

export const getClasses = () => read<Room[]>((db) => roomsOf(db, me(db)).map((room) => shownRoom(db, room)), () => [])

export const getClass = (id: string) =>
  read<RoomData>(
    (db) => {
      const room = ownRoom(db, id)
      return { ...shownRoom(db, room), list: studentsOf(db, room.classRoom.id).map((student) => studentRow(db, room, student)) }
    },
    (data) => ({ ...data, students: 0, list: [] }),
  )

/** `path` is the class and the student: "mathematics-9a|student-1". */
export const getStudent = (path: string) =>
  read<StudentData>(
    (db) => {
      const [roomId, studentId] = path.split('|')
      const room = ownRoom(db, roomId)
      const student = ownStudent(db, room, studentId)
      const term = currentTerm(db)
      const { parts, works } = bookOf(db, room.id, term.id)
      return {
        ...studentRow(db, room, student),
        className: room.classRoom.name,
        subject: room.subject,
        term: term.name,
        notPresent: recordsOf(db, student).filter((item) => item.status !== 'Present').map(({ date, status }) => ({ date, status })),
        works: works.map(({ id, name, max, marks, partId, published }) => ({ id, name, max, published, part: parts.find((part) => part.id === partId)?.name ?? '', mark: marks[student.id] })),
        // Names only. Teachers write in Chat and do not get phone numbers.
        parents: parentsOf(db, student.id).map(({ id, name, relationship }) => ({ id, name, relationship })),
      }
    },
    (data) => ({ ...data, notPresent: [], works: [], parents: [], attendance: { days: 0, present: 0, absent: 0, late: 0, excused: 0 }, result: { total: 0, outOf: 0, complete: false } }),
  )

/* ---------- Notifications ---------- */

export const getNotifications = () =>
  read<Notification[]>(
    (db) => {
      const teacher = me(db)
      const read = db.read[teacher.id] ?? []
      const list: Notification[] = db.announcements
        .filter((item) => ['Everyone', 'All teachers'].includes(item.audience))
        .map((item) => ({ id: item.id, text: item.title, at: item.sentAt, read: read.includes(item.id) }))

      for (const chat of planHasChat(db) ? db.chats.filter((item) => item.teacherId === teacher.id) : []) {
        for (const message of chat.messages) {
          // Messages from quiet hours wait in Chat and do not ring here. Older ones are not listed.
          if (message.from !== 'parent' || message.quiet || message.at < dayOf(addDays(new Date(), -14))) continue
          list.push({ id: message.id, text: `New message from ${chatTitle(db, chat.parentId, chat.studentId)}`, at: message.at, read: message.state === 'Seen' || read.includes(message.id), to: `/chat/${chatId(chat.parentId, chat.studentId)}` })
        }
      }

      const ownClass = db.classes.find((item) => item.homeroomTeacherId === teacher.id)
      const room = roomsOf(db, teacher).find(({ classRoom }) => classRoom.id === ownClass?.id)
      for (const notice of room ? db.notices.filter((item) => item.classId === ownClass!.id && item.state === 'Failed') : []) {
        list.push({ id: notice.id, text: `An SMS to ${db.parents.find(({ id }) => id === notice.parentId)?.name} was not delivered`, at: notice.sentAt!, read: read.includes(notice.id), to: `/classes/${room!.id}/attendance` })
      }
      return list.sort((a, b) => b.at.localeCompare(a.at))
    },
    () => [],
  )

export const markNotificationsRead = (ids: string[]) =>
  change((db) => {
    const teacher = me(db).id
    db.read[teacher] = [...new Set([...(db.read[teacher] ?? []), ...ids])]
  })
