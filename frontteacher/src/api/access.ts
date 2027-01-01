/*
 * Who may see what. Every function in this folder finds records through these.
 * BACKEND MUST CHECK the same on every request, and take the teacher from the log in:
 * hiding something on a page is never the protection.
 */
import { currentTeacher } from '../lib/session'
import type { ClassRoom, Database, Room, Student, Teacher, Term } from '../types'
import { today } from '../lib/format'
import { ApiError } from './errors'

export type OwnRoom = { id: string; classRoom: ClassRoom; subject: string; homeroom: boolean }

const missing = (message: string) => new ApiError(message, { notFound: true })

export function me(db: Database): Teacher {
  const teacher = db.teachers.find((item) => item.id === currentTeacher())
  if (!teacher) throw new ApiError('Log in again.')
  return teacher
}

export const studentsOf = (db: Database, classId: string): Student[] =>
  db.students.filter((student) => student.classId === classId).sort((a, b) => a.name.localeCompare(b.name))

/** One for each class and subject, and one for a homeroom class the teacher does not teach. */
export function roomsOf(db: Database, teacher: Teacher): OwnRoom[] {
  const room = (id: string, classRoom: ClassRoom, subject: string) => ({ id, classRoom, subject, homeroom: classRoom.homeroomTeacherId === teacher.id })
  const taught = db.teaching.filter((item) => item.teacherId === teacher.id).map((item) => room(item.id, db.classes.find(({ id }) => id === item.classId)!, item.subject))
  const led = db.classes
    .filter((item) => item.homeroomTeacherId === teacher.id && !taught.some(({ classRoom }) => classRoom.id === item.id))
    .map((item) => room(`homeroom-${item.id}`, item, ''))
  return [...taught, ...led].sort((a, b) => a.classRoom.grade - b.classRoom.grade || a.classRoom.name.localeCompare(b.classRoom.name) || a.subject.localeCompare(b.subject))
}

export function ownRoom(db: Database, id: string): OwnRoom {
  const room = roomsOf(db, me(db)).find((item) => item.id === id)
  if (!room) throw missing('This class is not one of yours.')
  return room
}

export function ownStudent(db: Database, room: OwnRoom, id: string): Student {
  const student = studentsOf(db, room.classRoom.id).find((item) => item.id === id)
  if (!student) throw missing('This student is not in your class.')
  return student
}

export const shownRoom = (db: Database, { id, classRoom, subject, homeroom }: OwnRoom): Room => ({ id, className: classRoom.name, subject, homeroom, students: studentsOf(db, classRoom.id).length })

export const parentsOf = (db: Database, studentId: string) =>
  db.parents.flatMap((parent) => parent.children.filter((child) => child.studentId === studentId).map(({ relationship }) => ({ ...parent, relationship })))

/** The term of today, or the last one that started. */
export const currentTerm = (db: Database): Term => db.terms.findLast((term) => term.startsOn <= today()) ?? db.terms[0]

export const findTerm = (db: Database, id: string): Term => {
  const term = id ? db.terms.find((item) => item.id === id) : currentTerm(db)
  if (!term) throw missing('This term does not exist.')
  return term
}

export const planHasChat = (db: Database) => db.school.plan !== 'Standard'
