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
}

export type MessageRow = { id: string; subject: string; teacher: string; title: string; dueOn?: string; at: string }

export type NewMark = { id: string; subject: string; work: string; mark: string; at: string; updated: boolean }

/** Only what is new. */
export type HomeData = Me & {
  unread: MessageRow[]
  due: MessageRow[]
  marks: NewMark[]
  announcement?: { id: string; title: string; text?: string; at: string }
}

export type Notification = { id: string; text: string; at: string; to: string; read: boolean }
