/* What frontteacher sends through the link. It sends only this parent's own children. */

export type Child = {
  id: string
  name: string
  /** Empty when the child has no class. */
  className: string
  school: string
  /** The school's account is paused, so nothing about this child opens. */
  paused: boolean
  unreadMessages: number
  unreadChats: number
}

export type Me = { id: string; name: string; children: Child[] }

/** "Not taken" until the teacher saved and can no longer undo. */
export type TodayStatus = 'Present' | 'Late' | 'Absent' | 'Excused' | 'Not taken' | 'No school'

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
