/*
 * Trial, plan and student limit. BACKEND: use these same rules and decide them on the server.
 * The trial starts at the first log in, or 14 days after approval, whichever is first, and
 * there is one per license number. A school is never suspended automatically.
 */
import { findPlan, nearLimit, plans, trial } from '../data/plans'
import type { Subscription, SubscriptionData } from '../types'
import { addDays, dayOf } from './format'

const dateOf = (day: string) => new Date(`${day}T00:00:00`)

/** The same day some calendar months later. 31 December and 2 months is the last day of February. */
export function addMonths(day: string, months: number): string {
  const from = dateOf(day)
  const lastDay = new Date(from.getFullYear(), from.getMonth() + months + 1, 0).getDate()
  return dayOf(new Date(from.getFullYear(), from.getMonth() + months, Math.min(from.getDate(), lastDay)))
}

const daysBetween = (from: string, to: string) => Math.round((dateOf(to).getTime() - dateOf(from).getTime()) / 86_400_000)

/** Days after the due day before "Payment due" becomes "Overdue". The same as in the owner area. */
const graceDays = 7

export function describe(subscription: Subscription, students: number, today = dayOf(new Date())): SubscriptionData {
  const { planId, trialEndsOn, paidUntil } = subscription
  const plan = findPlan(planId)
  // The last day of the trial is still free.
  const onTrial = today <= trialEndsOn
  const dueOn = paidUntil ?? trialEndsOn
  const lateBy = daysBetween(dueOn, today)
  const status = onTrial ? 'Free trial' : paidUntil && today < paidUntil ? 'Active' : lateBy <= graceDays ? 'Payment due' : 'Overdue'

  return {
    ...subscription,
    plan,
    status,
    onTrial,
    daysLeft: daysBetween(today, trialEndsOn),
    dueOn,
    students,
    room: students >= plan.students ? 'full' : students >= plan.students * nearLimit ? 'near' : 'open',
    biggerPlan: plans.find((other) => other.students > plan.students),
  }
}

/** How much of the free trial has passed, from 0 to 1. */
export const trialUsed = ({ trialEndsOn, daysLeft }: SubscriptionData) =>
  Math.min(1, Math.max(0, 1 - daysLeft / daysBetween(addMonths(trialEndsOn, -trial.months), trialEndsOn)))

/** The day the trial ends, seen from one of the reminder days. */
export const daysBefore = (day: string, days: number) => dayOf(addDays(dateOf(day), -days))
