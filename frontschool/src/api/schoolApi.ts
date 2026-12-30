import { billing, findPlan, priceText, trial } from '../data/plans'
import { newSchoolData, sampleData } from '../data/sampleData'
import { notifyChange } from '../lib/changes'
import { count, dayOf, formatDate } from '../lib/format'
import { currentSession } from '../lib/session'
import { addMonths, daysBefore, describe } from '../lib/subscription'
import type { DashboardData, Database, Notification, SchoolData, SetupStep, Subscription, SubscriptionData, Todo } from '../types'
import { ApiError } from './errors'

/*
 * THE ONLY FILE TO REPLACE WHEN THE BACKEND IS READY.
 *
 * Pages call the exported functions below and know nothing about sample data.
 * Keep each function's name, arguments and result, and swap its body for a request.
 *
 * BACKEND MUST CHECK on every request: who is logged in, and that each record
 * belongs to that admin's school. Never take the school from the browser.
 *
 * To see the list states, add one of these before the # in the address:
 *   ?preview=loading   ?preview=empty   ?preview=error
 * and to try the plan rules:
 *   ?students=250   ?trial=14   (days left of the free trial, below 0 once it ended)
 */

const pause = () => new Promise((resolve) => setTimeout(resolve, 250))
const query = () => new URLSearchParams(window.location.search)
const previewState = () => query().get('preview')

function numberFrom(name: string, otherwise: number) {
  const value = query().get(name)
  return value !== null && Number.isFinite(Number(value)) ? Number(value) : otherwise
}

let held: { key: string; db: Database } | undefined

/** Plan choices and payments are kept for this tab, so they survive a refresh. */
const storageKey = () => `zema-school-preview-plan:${currentSession()}:${window.location.search}`

function database(): Database {
  const key = storageKey()
  if (held?.key !== key) {
    const isNew = currentSession() === 'new' || previewState() === 'empty'
    const db = isNew ? newSchoolData() : sampleData(numberFrom('students', 40), numberFrom('trial', 23))
    try {
      const saved = sessionStorage.getItem(key)
      if (saved) db.subscription = JSON.parse(saved) as Subscription
    } catch {
      // Blocked or damaged storage. The sample still works.
    }
    held = { key, db }
  }
  return held.db
}

const subscriptionOf = (db: Database): SubscriptionData => describe(db.subscription, db.students.length)

async function read<T>(work: (db: Database) => T): Promise<T> {
  const state = previewState()
  if (state === 'loading') return new Promise<T>(() => {})
  await pause()
  if (state === 'error') throw new ApiError('The information could not be loaded. Check your connection and try again.')
  return structuredClone(work(database()))
}

/* ---------- Log in ---------- */

/** PREVIEW: any email and password works. BACKEND: check both and start a secure session. */
export async function logIn(email: string, password: string): Promise<void> {
  await pause()
  if (!email.trim() || !password) throw new ApiError('Enter your email and password.')
}

/** BACKEND: send the link only if the email is an admin's, and answer the same either way. */
export async function requestPasswordReset(email: string): Promise<void> {
  await pause()
  if (!email.trim()) throw new ApiError('Enter your email.')
}

/* ---------- Plan and payment ---------- */

export const getSchool = (): Promise<SchoolData> => read((db) => ({ school: db.school, subscription: subscriptionOf(db) }))

function saveSubscription(subscription: Subscription) {
  database().subscription = subscription
  try {
    sessionStorage.setItem(storageKey(), JSON.stringify(subscription))
  } catch {
    // Not kept for the next refresh, but the change still shows now.
  }
  notifyChange()
}

/** BACKEND MUST CHECK: the plan has room for the students the school has now. */
export async function choosePlan(planId: string): Promise<void> {
  await pause()
  const db = database()
  const plan = findPlan(planId)
  if (db.students.length > plan.students) {
    throw new ApiError(`${plan.name} is for up to ${plan.students} students. You have ${db.students.length}.`)
  }
  const { subscription } = db
  // Before the first payment the trial takes the new limit at once. After it, the next payment does.
  saveSubscription(
    subscription.paidUntil
      ? { ...subscription, nextPlanId: planId === subscription.planId ? undefined : planId }
      : { ...subscription, planId, nextPlanId: undefined },
  )
}

/**
 * PREVIEW ONLY: no money moves, and this folder holds no Chapa key.
 * BACKEND: create the Chapa checkout on the server, and mark it paid only after Chapa's
 * signed webhook has been checked. Never because the person came back from Chapa.
 */
export async function confirmPayment(): Promise<void> {
  await pause()
  const db = database()
  const { planId, nextPlanId, trialEndsOn, paidUntil } = db.subscription
  const next = findPlan(nextPlanId ?? planId)
  if (db.students.length > next.students) throw new ApiError(`Choose a bigger plan first. ${next.name} is for up to ${next.students} students.`)
  // Paying early loses nothing: the period is added after the trial or the paid time.
  const from = [dayOf(new Date()), trialEndsOn, paidUntil ?? ''].sort().at(-1)!
  saveSubscription({ planId: next.id, trialEndsOn, paidUntil: addMonths(from, billing.months) })
}

/** A sentence about the free trial or the payment, or nothing when there is nothing to do. */
function billingNeed(subscription: SubscriptionData) {
  const { status, daysLeft, dueOn, payPlan, paidUntil } = subscription
  if (status === 'Payment due' || status === 'Overdue') {
    return { title: `Payment of ${priceText(payPlan)}`, detail: `Was due ${formatDate(dueOn)}`, status }
  }
  if (status === 'Free trial' && !paidUntil && daysLeft <= Math.max(...trial.reminderDays)) {
    return { title: `Free trial: ${count(daysLeft, 'day')} left`, detail: 'Choose a plan and pay before it ends.', status: 'Waiting' as const }
  }
  return null
}

/* ---------- Notifications ---------- */

const readIds = new Set<string>()

export const getNotifications = (): Promise<Notification[]> =>
  read((db) => {
    const list = db.parentRequests.map((request) => {
      const child = db.students.find((student) => student.id === request.studentId)
      return { id: request.id, text: `${request.name} asks to be linked to ${child?.name}`, to: '/students', at: request.sentAt }
    })
    const subscription = subscriptionOf(db)
    const { onTrial, daysLeft, trialEndsOn, paidUntil } = subscription
    // BACKEND: also send these reminders by email.
    if (onTrial && !paidUntil) {
      for (const days of trial.reminderDays.filter((mark) => daysLeft <= mark)) {
        const day = daysBefore(trialEndsOn, days)
        list.push({ id: `trial-${days}`, text: `Your free trial ends in ${count(days, 'day')}, on ${formatDate(trialEndsOn)}`, to: '/payments', at: `${day}T08:00:00` })
      }
    } else if (subscription.status === 'Payment due' || subscription.status === 'Overdue') {
      list.push({ id: `pay-${subscription.dueOn}`, text: `${billingNeed(subscription)!.title} was due ${formatDate(subscription.dueOn)}`, to: '/payments', at: `${dayOf(new Date())}T08:00:00` })
    }
    return list.sort((a, b) => b.at.localeCompare(a.at)).map((item) => ({ ...item, read: readIds.has(item.id) }))
  })

export async function markNotificationRead(id: string): Promise<void> {
  readIds.add(id)
  notifyChange()
}

/* ---------- Dashboard ---------- */

function setupSteps(db: Database): SetupStep[] {
  return [
    { id: 'year', title: 'Set the school year and terms', text: 'The dates everything else belongs to.', to: '/settings', done: !!db.year },
    { id: 'classes', title: 'Add classes', text: 'For example Grade 9 A.', to: '/classes', done: db.classes.length > 0 },
    { id: 'teachers', title: 'Invite teachers', text: 'By email or phone.', to: '/teachers', done: db.teachers.length > 0 },
    { id: 'students', title: 'Add students', text: 'One by one, or from a CSV file.', to: '/students', done: db.students.length > 0 },
    { id: 'parents', title: 'Give codes to parents', text: 'A private code for each child.', to: '/students', done: db.parents.length > 0 },
  ]
}

/** Only things that need an admin, in order of importance. */
function todos(db: Database): Todo[] {
  const list: Todo[] = []
  const add = (number: number, todo: Omit<Todo, 'status'>) => {
    if (number > 0) list.push({ ...todo, status: 'Waiting' })
  }

  const requests = db.parentRequests.length
  add(requests, { id: 'requests', title: count(requests, 'join request'), detail: 'Parents waiting for your approval.', to: '/students', action: 'Review join requests' })

  const noClass = db.students.filter((student) => !student.classId).length
  add(noClass, { id: 'class', title: `${count(noClass, 'student')} without a class`, detail: 'Put each student in one class.', to: '/classes', action: 'Add to a class' })

  const withParent = new Set(db.parents.flatMap((parent) => parent.studentIds))
  const noParent = db.students.filter((student) => !withParent.has(student.id)).length
  add(noParent, { id: 'parent', title: `${count(noParent, 'student')} without a parent`, detail: 'Give their parents a code.', to: '/students', action: 'See students' })

  const noTeacher = db.classes.filter((room) => !room.homeroomTeacherId)
  add(noTeacher.length, { id: 'teacher', title: `${count(noTeacher.length, 'class', 'classes')} without a teacher`, detail: noTeacher.map((room) => room.name).join(', '), to: '/classes', action: 'Choose a teacher' })

  const need = billingNeed(subscriptionOf(db))
  if (need) list.push({ id: 'bill', ...need, to: '/payments', action: 'Go to payments' })
  return list
}

export const getDashboard = (): Promise<DashboardData> =>
  read((db) => ({
    setup: setupSteps(db),
    todos: todos(db),
    totals: { students: db.students.length, teachers: db.teachers.length, parents: db.parents.length, classes: db.classes.length },
    announcements: [...db.announcements].sort((a, b) => b.sentAt.localeCompare(a.sentAt)).slice(0, 3),
    subscription: subscriptionOf(db),
  }))
