/* ---------- The sample records. The backend will keep these. ---------- */

export type Teacher = { id: string; staffNumber: string; name: string; phone: string }

export type ClassRoom = {
  id: string
  name: string
  grade: number
  /** Empty when the class has no homeroom teacher. */
  homeroomTeacherId?: string
}

/** One subject taught to one class by one teacher. */
export type Teaching = { id: string; classId: string; subject: string; teacherId: string }

/** The class is empty when the student has none. */
export type Student = { id: string; studentNumber: string; name: string; classId?: string }

export type Parent = { id: string; name: string; phone: string; children: { studentId: string; relationship: string }[] }

export type Term = { id: string; name: string; startsOn: string; endsOn: string }

export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused'

/** One for each student and day. Days are written as 2026-12-30. */
export type AttendanceRecord = { classId: string; studentId: string; date: string; status: AttendanceStatus }

/** What one parent is told about one student's day. */
export type Notice = {
  id: string
  classId: string
  studentId: string
  parentId: string
  date: string
  kind: 'Absent' | 'Late' | 'Excused' | 'Correction'
  text: string
  /** False when it is shown in the app only. */
  sms: boolean
  state: 'Waiting' | 'Sent' | 'Failed'
  sendAt: number
  sentAt?: string
}

/** Why a child was absent, from one parent to the homeroom teacher. One for each student and day. */
export type AbsenceReason = {
  id: string
  studentId: string
  parentId: string
  date: string
  reason: string
  note: string
  at: string
  answer?: 'Accepted' | 'Not accepted'
  answeredAt?: string
}

/** What both sides see. */
export type ReasonState = 'Sent' | 'Accepted' | 'Not accepted'

export type Undo = { date: string; until: number; records: AttendanceRecord[]; waiting: Notice[]; /** What students see until the time is over. */ seen: AttendanceRecord[] }

/** One part of a grading plan. All parts of a plan make 100 points. */
export type Part = { id: string; name: string; points: number }

/** "Missed" counts as 0. "Excused" is left out. A student with no mark is not marked yet. */
export type Mark = number | 'Missed' | 'Excused'

/** One quiz, assignment or exam. */
export type Work = { id: string; partId: string; name: string; max: number; published: boolean; marks: Record<string, Mark>; publishedAt?: string }

export type MarkChange = { id: string; studentId: string; work: string; from: string; to: string; reason: string; by: string; at: string }

/** The marks of one class in one subject and one term. */
export type Book = { parts: Part[]; works: Work[]; history: MarkChange[]; closedAt?: string }

export type ClassMessage = {
  id: string
  room: string
  title: string
  text: string
  dueOn?: string
  /** PREVIEW: only the name and size. The file itself is not kept. */
  file?: { name: string; size: number }
  sentAt: string
  editedAt?: string
  seenBy: string[]
}

export type ChatMessage = {
  id: string
  from: 'teacher' | 'parent'
  text: string
  at: string
  state: 'Sent' | 'Seen' | 'Failed'
  /** It came in the teacher's quiet hours, so the bell stayed silent. */
  quiet?: boolean
}

/** One for each teacher, parent and child. */
export type Chat = { teacherId: string; parentId: string; studentId: string; messages: ChatMessage[]; reportedAt?: string }

export type QuietHours = { on: boolean; from: string; to: string }

export type SchoolPlan = 'Free trial' | 'Standard' | 'Plus' | 'Premium'

/** "Everyone", "All teachers", "All parents", "All students", or "Chosen classes" with the last two fields. */
export type Announcement = { id: string; title: string; text?: string; audience: string; sentAt: string; classIds?: string[]; to?: ('Students' | 'Parents')[] }

/** A password is never kept, only its hash. */
export type StudentAccount = { salt: string; hash: string }

export type Database = {
  school: { name: string; plan: SchoolPlan; phone: string; paused?: boolean }
  terms: Term[]
  teachers: Teacher[]
  classes: ClassRoom[]
  teaching: Teaching[]
  students: Student[]
  parents: Parent[]
  announcements: Announcement[]
  attendance: AttendanceRecord[]
  notices: Notice[]
  /** By class. Works until the messages are sent. */
  undo: Record<string, Undo>
  /** By room and term: "mathematics-9a|term-1". */
  books: Record<string, Book>
  messages: ClassMessage[]
  chats: Chat[]
  reasons: AbsenceReason[]
  /** In-app notices for these students and their parents. */
  familyNotes: { id: string; studentIds: string[]; text: string; at: string }[]
  /** By teacher. */
  quietHours: Record<string, QuietHours>
  /** Notification ids each teacher has read. */
  read: Record<string, string[]>
  /** Students who chose their own password. The others still use the one on their login card. */
  studentAccounts: Record<string, StudentAccount>
  /** Notification ids each student has read. */
  studentRead: Record<string, string[]>
  /** What a parent has read about one child, by "parent-1|student-1". Never counts as read by the student. */
  parentRead: Record<string, string[]>
  /** Messages with a date that each student ticked as done. Nobody else sees this. */
  studentDone: Record<string, string[]>
  /** Students who left or graduated. They keep their old grades and get nothing new. */
  leftStudents: string[]
  /** DEMO ONLY: acts as if the internet is off. */
  pretendOffline: boolean
  /** DEMO ONLY: the complete records of other schools. Only frontparent reads them, for a parent with a child there. */
  otherSchools: Database[]
}

/* ---------- What the pages receive ---------- */

/** One class in one subject. The subject is empty for a homeroom class the teacher does not teach. */
export type Room = { id: string; className: string; subject: string; homeroom: boolean; students: number }

/** In days. */
export type Attendance = { days: number; present: number; absent: number; late: number; excused: number }

/** `outOf` leaves out the parts that have no marks yet. */
export type Result = { total: number; outOf: number; complete: boolean }

export type StudentRow = { id: string; studentNumber: string; name: string; attendance: Attendance; result: Result }

export type RoomData = Room & { list: StudentRow[] }

export type StudentData = StudentRow & {
  className: string
  subject: string
  term: string
  /** Days the student was not simply present, newest first. */
  notPresent: { date: string; status: AttendanceStatus }[]
  works: { id: string; name: string; part: string; max: number; mark?: Mark; published: boolean }[]
  parents: { id: string; name: string; relationship: string }[]
}

export type Todo = { id: string; kind: 'attendance' | 'chat' | 'marks'; title: string; detail: string; to: string; action: string }

export type HomeData = { name: string; todos: Todo[]; rooms: Room[] }

export type Me = Teacher & { school: string; quietHours: QuietHours; unreadChats: number }

export type Notification = { id: string; text: string; at: string; read: boolean; to?: string }

export type AttendanceData = {
  date: string
  taken: boolean
  canEdit: boolean
  homeroomTeacher?: string
  rows: { id: string; name: string; studentNumber: string; status: AttendanceStatus }[]
  /** Until then the last save can be undone, and students do not see it. */
  undoUntil?: number
  /** Parents who will be told, and when. */
  waiting?: { parents: number; at: number }
  notified: { id: string; parent: string; student: string; kind: Notice['kind']; sms: boolean; state: Notice['state'] }[]
  /** Only for the homeroom teacher. */
  reasons: { id: string; studentId: string; parent: string; reason: string; note: string; state: ReasonState }[]
  /** Students who are not present and have no parent to tell. */
  noParent: string[]
  /** Absent again after a correction. No second SMS is sent on one day. */
  notToldAgain: string[]
}

export type MarksData = {
  terms: Term[]
  term: Term
  subject: string
  parts: Part[]
  works: Work[]
  students: { id: string; name: string; studentNumber: string }[]
  history: (MarkChange & { student: string })[]
  closedAt?: string
  copyFrom: { id: string; label: string; parts: Part[] }[]
}

export type MessagesData = { students: number; list: (ClassMessage & { seen: number })[] }

export type ChatRow = { id: string; title: string; last?: ChatMessage; unread: number }

export type ChatList = { allowed: boolean; chats: ChatRow[]; others: ChatRow[] }

export type ChatData = ChatRow & { allowed: boolean; canWrite: boolean; messages: ChatMessage[]; reportedAt?: string }
