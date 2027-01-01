import { failingParentId, undoSeconds } from '../data/demo'
import { firstName, formatDay, today } from '../lib/format'
import { reasonState } from '../lib/reasons'
import type { AttendanceData, AttendanceStatus, Database, Notice, Undo } from '../types'
import { me, ownRoom, parentsOf, studentsOf } from './access'
import { ApiError } from './errors'
import { change, changeNow, newId, peek, read } from './store'

/*
 * BACKEND MUST DO: send the SMS and in-app notices itself when the undo time is over, also
 * when every phone is closed. Here they are only simulated, while this app is open.
 */
const waitMs = undoSeconds * 1000

const sameDay = (classId: string, date: string) => (item: { classId: string; date: string }) => item.classId === classId && item.date === date

/** `path` is the class and the day: "mathematics-9a|2027-01-15". */
export const getAttendance = (path: string) =>
  read<AttendanceData>(
    (db) => {
      const [roomId, date] = path.split('|')
      const { classRoom, homeroom } = ownRoom(db, roomId)
      const students = studentsOf(db, classRoom.id)
      const records = new Map(db.attendance.filter(sameDay(classRoom.id, date)).map((record) => [record.studentId, record.status]))
      const notices = db.notices.filter(sameDay(classRoom.id, date))
      const waiting = notices.filter((notice) => notice.state === 'Waiting')
      const nameOf = (id: string) => db.students.find((student) => student.id === id)?.name ?? ''
      const isToday = date === today()
      const undo = db.undo[classRoom.id]
      return {
        date,
        taken: records.size > 0,
        canEdit: homeroom,
        homeroomTeacher: db.teachers.find((teacher) => teacher.id === classRoom.homeroomTeacherId)?.name,
        rows: students.map(({ id, name, studentNumber }) => ({ id, name, studentNumber, status: records.get(id) ?? 'Present' })),
        undoUntil: homeroom && undo?.date === date && undo.until > Date.now() ? undo.until : undefined,
        waiting: waiting.length > 0 ? { parents: new Set(waiting.map((notice) => notice.parentId)).size, at: waiting[0].sendAt } : undefined,
        notified: notices
          .filter((notice) => notice.state !== 'Waiting')
          .map(({ id, parentId, studentId, kind, sms, state }) => ({ id, parent: db.parents.find((parent) => parent.id === parentId)?.name ?? '', student: nameOf(studentId), kind, sms, state })),
        reasons: homeroom
          ? db.reasons
              .filter((item) => item.date === date && students.some(({ id }) => id === item.studentId) && ['Absent', 'Excused'].includes(records.get(item.studentId) ?? ''))
              .map((item) => ({ id: item.id, studentId: item.studentId, parent: db.parents.find(({ id }) => id === item.parentId)?.name ?? 'Parent', reason: item.reason, note: item.note, state: reasonState(item, records.get(item.studentId)) }))
          : [],
        noParent: isToday ? students.filter(({ id }) => (records.get(id) ?? 'Present') !== 'Present' && parentsOf(db, id).length === 0).map(({ name }) => name) : [],
        notToldAgain: students.filter(({ id }) => records.get(id) === 'Absent' && notices.some((notice) => notice.studentId === id && notice.kind === 'Correction' && notice.state !== 'Waiting')).map(({ name }) => name),
      }
    },
    (data) => ({ ...data, rows: [], reasons: [], notified: [], noParent: [], notToldAgain: [], waiting: undefined }),
  )

/** Replaces what is waiting for one student with what the parents must still hear today. */
function planNotices(db: Database, classId: string, studentId: string, date: string, status: AttendanceStatus) {
  const isMine = (notice: Notice) => notice.studentId === studentId && notice.date === date
  db.notices = db.notices.filter((notice) => !isMine(notice) || notice.state !== 'Waiting')
  // Each kind is sent once a day at most, so nobody gets two SMS about the same absence.
  const told = (kind: Notice['kind']) => db.notices.some((notice) => isMine(notice) && notice.kind === kind)

  const name = firstName(db.students.find((student) => student.id === studentId)!.name)
  const school = db.school.name
  const kinds: [Notice['kind'], string, boolean][] = []
  if (status === 'Absent' && !told('Absent')) kinds.push(['Absent', `${school}: ${name} was marked absent today, ${formatDay(date)}. Questions? Contact the school.`, true])
  if ((status === 'Present' || status === 'Late') && told('Absent') && !told('Correction')) kinds.push(['Correction', `Correction: ${name} was present today.`, true])
  if (status === 'Late' && !told('Late')) kinds.push(['Late', `${name} was late today, ${formatDay(date)}.`, false])
  if (status === 'Excused' && !told('Excused')) kinds.push(['Excused', `${name} was excused today, ${formatDay(date)}.`, false])

  for (const [kind, text, sms] of kinds) {
    for (const parent of parentsOf(db, studentId)) {
      db.notices.push({ id: newId(), classId, studentId, parentId: parent.id, date, kind, text, sms, state: 'Waiting', sendAt: Date.now() + waitMs })
    }
  }
}

export const saveAttendance = (roomId: string, date: string, statuses: Record<string, AttendanceStatus>) =>
  change((db) => {
    const { classRoom, homeroom } = ownRoom(db, roomId)
    if (!homeroom) throw new ApiError('Only the homeroom teacher can take attendance.')
    if (!date || date > today()) throw new ApiError('Choose today or a day before.')
    const isSame = sameDay(classRoom.id, date)
    const before = db.attendance.filter(isSame)
    const waiting = db.notices.filter((notice) => isSame(notice) && notice.state === 'Waiting')

    const students = studentsOf(db, classRoom.id)
    db.attendance = [
      ...db.attendance.filter((record) => !isSame(record)),
      ...students.map(({ id }) => ({ classId: classRoom.id, studentId: id, date, status: statuses[id] ?? ('Present' as const) })),
    ]
    // A change to a day before sends nothing.
    if (date !== today()) return
    for (const { id } of students) planNotices(db, classRoom.id, id, date, statuses[id] ?? 'Present')
    // Saved again within the undo time: students still see what was there before the first save.
    const earlier = db.undo[classRoom.id]
    const isOpen = earlier?.date === date && earlier.until > Date.now()
    db.undo[classRoom.id] = { date, until: Date.now() + waitMs, records: before, waiting, seen: isOpen ? earlier.seen : before }
  })

/** Puts back what was saved before, and answers with it. */
export const undoAttendance = (roomId: string, date: string) =>
  change((db): Record<string, AttendanceStatus> => {
    const { classRoom, homeroom } = ownRoom(db, roomId)
    const undo = db.undo[classRoom.id]
    if (!homeroom || !undo || undo.date !== date || undo.until <= Date.now()) throw new ApiError('The messages were already sent, so this cannot be undone.')
    const isSame = sameDay(classRoom.id, date)
    db.attendance = [...db.attendance.filter((record) => !isSame(record)), ...undo.records]
    db.notices = [...db.notices.filter((notice) => !isSame(notice) || notice.state !== 'Waiting'), ...undo.waiting.map((notice) => ({ ...notice, sendAt: Date.now() + waitMs }))]
    delete db.undo[classRoom.id]
    return Object.fromEntries(undo.records.map((record) => [record.studentId, record.status]))
  })

/** Only the homeroom teacher decides. "Accepted" changes Absent to Excused, and tells the parents in the app. */
export const answerReason = (reasonId: string, accept: boolean) =>
  change((db) => {
    const reason = db.reasons.find((item) => item.id === reasonId)
    const isIt = (record: { studentId: string; date: string }) => record.studentId === reason?.studentId && record.date === reason.date
    const record = db.attendance.find(isIt)
    if (!reason || !record || !db.classes.some((room) => room.id === record.classId && room.homeroomTeacherId === me(db).id)) throw new ApiError('This reason cannot be answered.')
    if (record.status !== 'Absent') throw new ApiError('This student is not marked absent any more.')

    Object.assign(reason, { answer: accept ? 'Accepted' : 'Not accepted', answeredAt: new Date().toISOString() })
    if (!accept) return
    record.status = 'Excused'
    // An undo that is still open must not bring the absence back.
    const undo = db.undo[record.classId]
    for (const before of undo ? [...undo.records, ...undo.seen] : []) if (isIt(before) && before.status === 'Absent') before.status = 'Excused'

    const name = firstName(db.students.find((student) => student.id === reason.studentId)!.name)
    const now = Date.now()
    for (const parent of parentsOf(db, reason.studentId)) {
      db.notices.push({ id: newId(), classId: record.classId, studentId: reason.studentId, parentId: parent.id, date: reason.date, kind: 'Excused', text: `${name} is excused on ${formatDay(reason.date)}.`, sms: false, state: 'Sent', sendAt: now, sentAt: new Date(now).toISOString() })
    }
  })

export const sendAgain = (noticeId: string) =>
  change((db) => {
    const notice = db.notices.find((item) => item.id === noticeId)
    if (!notice || !db.classes.some((room) => room.id === notice.classId && room.homeroomTeacherId === me(db).id)) throw new ApiError('This message cannot be sent again.')
    Object.assign(notice, { state: 'Sent', sentAt: new Date().toISOString() })
  })

/** SIMULATED. Sends what is due and ends the undo time, or does both now when `all` is true. */
export function sendDue(all = false) {
  const isDue = (notice: Notice) => notice.state === 'Waiting' && (all || notice.sendAt <= Date.now())
  const isOver = (undo: Undo) => all || undo.until <= Date.now()
  if (!peek((db) => db.notices.some(isDue) || Object.values(db.undo).some(isOver))) return
  changeNow((db) => {
    for (const notice of db.notices.filter(isDue)) {
      Object.assign(notice, { state: notice.sms && notice.parentId === failingParentId ? 'Failed' : 'Sent', sentAt: new Date().toISOString() })
    }
    db.undo = Object.fromEntries(Object.entries(db.undo).filter(([, undo]) => !isOver(undo)))
  })
}
