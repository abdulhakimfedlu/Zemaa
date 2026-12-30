import type { PaymentStatus } from '../types'
import { addDays, dayOf } from './format'
import { required, type Rule } from './rules'

const soonDays = 7

export const paymentStatuses: PaymentStatus[] = ['Overdue', 'Due soon', 'Paid', 'Not paid yet']

/** Worked out from the date each time, so a status can never be out of date. */
export function paymentStatusOn(nextDueOn?: string, today = new Date()): PaymentStatus {
  if (!nextDueOn) return 'Not paid yet'
  if (nextDueOn < dayOf(today)) return 'Overdue'
  return nextDueOn <= dayOf(addDays(today, soonDays)) ? 'Due soon' : 'Paid'
}

export const amountOf = (text: string) => Number(text.replace(/[,\s]/g, ''))

const amount: Rule = (value) => {
  if (!value.trim()) return 'Enter the amount.'
  return amountOf(value) > 0 && Number.isFinite(amountOf(value)) ? undefined : 'Enter a number above 0, such as 2500.'
}

export const paymentRules = {
  amount,
  paidOn: ((value) => {
    if (!value) return 'Choose the day the school paid.'
    return value > dayOf(new Date()) ? 'The payment date cannot be in the future.' : undefined
  }) satisfies Rule,
  nextDueOn: ((value, values) => {
    const missing = required('Choose the day the next payment is due.')(value, values)
    if (missing) return missing
    return value <= values.paidOn ? 'Choose a day after the payment date.' : undefined
  }) satisfies Rule,
}
