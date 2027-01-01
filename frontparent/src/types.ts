/* What frontteacher sends through the link. It sends only this parent's own children. */

export type Child = {
  id: string
  name: string
  /** Empty when the child has no class. */
  className: string
  school: string
  /** Of the school. */
  phone: string
  /** The school's account is paused, so nothing about this child opens. */
  paused: boolean
  unreadMessages: number
  unreadChats: number
}

export type Me = { id: string; name: string; children: Child[] }

export type DayStatus = 'Present' | 'Late' | 'Absent' | 'Excused'

export type ReasonState = 'Sent' | 'Accepted' | 'Not accepted'

/** Why the child was absent. `mine` is false when the other parent sent it, and then the note stays away. */
export type Reason = { reason: string; note: string; mine: boolean; state: ReasonState }

/** An absence this parent was told about, with what the attendance says now. */
export type Alert = { child: string; date: string; status: DayStatus; reason?: Reason }

/** One day. The status is missing when nothing was saved for it. */
export type Absence = { date: string; status?: DayStatus; reason?: Reason }

export type DayRecord = { date: string; status: DayStatus; reason?: Reason }

export type Term = { id: string; name: string }

/** `terms` starts with the term of now, and `term` is the one that is shown. */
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

/** "Not taken" until the teacher saved and can no longer undo. */
export type TodayStatus = DayStatus | 'Not taken' | 'No school'

export type Today = { child: string; status: TodayStatus }

export type Message = {
  id: string
  from: 'teacher' | 'school'
  subject: string
  /** Empty when it comes from the school. */
  teacher: string
  title: string
  text: string
  dueOn?: string
  at: string
}

export type NewMark = { id: string; room: string; term: string; subject: string; work: string; mark: string; at: string; updated: boolean }

export type NewChat = { id: string; teacherId: string; teacher: string; subject: string; text: string; at: string }

/** Only what is new about one child. */
export type HomeData = {
  /** Left or graduated: old grades stay, nothing new comes. */
  left: boolean
  marks: NewMark[]
  messages: Message[]
  news: Message[]
  due: Message[]
  chats: NewChat[]
}

/** About any of the children. `text` starts with the child's name, and `to` opens that child. */
export type Notification = { id: string; text: string; at: string; to: string; read: boolean }

/** DEMO ONLY. */
export type SampleParent = { id: string; name: string; children: string[] }
