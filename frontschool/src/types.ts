/* One school's records. Nothing here belongs to any other school. */
import type { Plan } from './data/plans'

export type SchoolInfo = { name: string; adminName: string; adminEmail: string }

export type Term = { id: string; name: string; startsOn: string; endsOn: string }

export type SchoolYear = { name: string; terms: Term[] }

export type ClassRoom = {
  id: string
  name: string
  grade: number
  /** Empty when the class has no homeroom teacher. */
  homeroomTeacherId?: string
}

export type Teacher = { id: string; staffNumber: string; name: string }

export type Student = {
  id: string
  studentNumber: string
  name: string
  /** Empty when the student has no class yet. */
  classId?: string
}

export type Parent = { id: string; name: string; phone: string; studentIds: string[] }

/** A parent who used a child's code and waits for an admin to approve. */
export type ParentRequest = {
  id: string
  name: string
  phone: string
  relationship: string
  studentId: string
  sentAt: string
}

export type Announcement = { id: string; title: string; audience: string; sentAt: string }

/** The school's plan with Zema Learn. Days are written as 2026-12-30. */
export type Subscription = {
  planId: string
  /** A change that starts with the next payment. */
  nextPlanId?: string
  trialEndsOn: string
  /** The day the next payment is due. Empty before the first payment. */
  paidUntil?: string
}

export type SubscriptionStatus = 'Free trial' | 'Active' | 'Payment due' | 'Overdue'

export type Database = {
  school: SchoolInfo
  year: SchoolYear | null
  classes: ClassRoom[]
  teachers: Teacher[]
  students: Student[]
  parents: Parent[]
  parentRequests: ParentRequest[]
  announcements: Announcement[]
  subscription: Subscription
}

/* What the pages receive. */

export type SubscriptionData = Subscription & {
  plan: Plan
  /** The plan the next payment is for. */
  payPlan: Plan
  status: SubscriptionStatus
  onTrial: boolean
  /** 0 on the last day of the trial. */
  daysLeft: number
  dueOn: string
  students: number
  room: 'open' | 'near' | 'full'
  biggerPlan?: Plan
}

export type SchoolData = { school: SchoolInfo; subscription: SubscriptionData }

export type Notification = { id: string; text: string; to: string; at: string; read: boolean }

export type SetupStep = { id: string; title: string; text: string; to: string; done: boolean }

export type Todo = { id: string; title: string; detail: string; to: string; action: string; status: 'Waiting' | 'Payment due' | 'Overdue' }

export type DashboardData = {
  setup: SetupStep[]
  todos: Todo[]
  totals: { students: number; teachers: number; parents: number; classes: number }
  announcements: Announcement[]
  subscription: SubscriptionData
}
