/* What frontteacher sends through the link. It sends only this student's own data. */

export type Me = {
  name: string
  studentNumber: string
  username: string
  /** Empty when the student has no class. */
  className: string
  school: string
  /** Left or graduated: old grades stay, nothing new comes. */
  left: boolean
  /** Messages that were not opened yet. */
  unread: number
}

export type Message = {
  id: string
  from: 'teacher' | 'school'
  subject: string
  /** Empty when it comes from the school. */
  teacher: string
  title: string
  text: string
  dueOn?: string
  /** PREVIEW: only the name and size, so it cannot be opened yet. */
  file?: { name: string; size: number }
  at: string
  edited: boolean
  unread: boolean
  /** Ticked by the student, for the student only. */
  done: boolean
}

export type NewMark = { id: string; room: string; term: string; subject: string; work: string; mark: string; at: string; updated: boolean }

/** Only what is new. */
export type HomeData = {
  left: boolean
  unread: Message[]
  due: Message[]
  marks: NewMark[]
  news: Message[]
}

export type Term = { id: string; name: string }

/** `outOf` is 0 until something is marked. `final` is true only when all marks are published. */
export type Result = { total: string; outOf: number; final: boolean }

type Subject = { id: string; subject: string; teacher: string; result: Result }

/** `terms` starts with the term of now, and `term` is the one that is shown. */
export type Grades = { terms: Term[]; term: string; subjects: Subject[] }

export type GradePart = {
  id: string
  name: string
  outOf: number
  /** Missing until something in this part is marked. Then `words` says why. */
  points?: number
  words: string
  works: { id: string; name: string; mark: string; updatedAt?: string }[]
}

export type SubjectGrades = Subject & { term: Term; parts: GradePart[] }

export type DayStatus = 'Present' | 'Late' | 'Absent' | 'Excused'

export type DayRecord = { date: string; status: DayStatus }

export type Attendance = {
  terms: Term[]
  term: string
  /** Days that were saved by the teacher. */
  days: number
  /** With the late days. */
  present: number
  late: number
  absent: number
  excused: number
  /** Newest first. */
  records: DayRecord[]
  homeroomTeacher: string
}

export type Notification = { id: string; text: string; at: string; to: string; read: boolean }
