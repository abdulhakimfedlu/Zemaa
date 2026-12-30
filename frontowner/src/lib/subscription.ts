/*
 * Trial and payment status. Worked out from dates each time, so it can never be out of date.
 * BACKEND: use these same rules. A school is never suspended automatically.
 */
import { graceDays, trial } from '../data/plans'
import type { School, SchoolStatus } from '../types'
import { addDays, dayOf } from './format'

export const schoolStatuses: SchoolStatus[] = ['Overdue', 'Payment due', 'Suspended', 'Free trial', 'Active']

const dateOf = (day: string) => new Date(`${day.slice(0, 10)}T00:00:00`)

/** The same day some calendar months later. 31 December and 2 months is the last day of February. */
export function addMonths(day: string, months: number): string {
  const from = dateOf(day)
  const lastDay = new Date(from.getFullYear(), from.getMonth() + months + 1, 0).getDate()
  return dayOf(new Date(from.getFullYear(), from.getMonth() + months, Math.min(from.getDate(), lastDay)))
}

export const daysBetween = (from: string, to: string) => Math.round((dateOf(to).getTime() - dateOf(from).getTime()) / 86_400_000)

/** Empty when the license already had its one free trial. */
export function trialEndOf(school: School): string | undefined {
  if (school.noTrial) return undefined
  if (school.trialExtendedTo) return school.trialExtendedTo
  const latest = dayOf(addDays(dateOf(school.registeredAt), trial.startsAfterDays))
  const first = school.firstLoginOn?.slice(0, 10)
  return addMonths(first && first < latest ? first : latest, trial.months)
}

/** `paidUntil` is the day the next payment is due, or nothing when the school never paid. */
export function statusOf(school: School, paidUntil?: string, today = dayOf(new Date())): SchoolStatus {
  if (school.suspended) return 'Suspended'
  const trialEnd = trialEndOf(school)
  // The last day of the trial is still free.
  if (trialEnd && today <= trialEnd) return 'Free trial'
  if (paidUntil && today < paidUntil) return 'Active'
  const dueSince = paidUntil ?? trialEnd ?? school.registeredAt.slice(0, 10)
  return daysBetween(dueSince, today) <= graceDays ? 'Payment due' : 'Overdue'
}
