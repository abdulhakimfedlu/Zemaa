/*
 * The billing settings and the plans the platform starts with. THE ONLY PLACE in this app they are written.
 * The owner edits the plans under Settings, so read them from the API, not from here.
 */
import type { Plan } from '../types'

export const billing = { period: 'per month', months: 1 }

export const trial = {
  months: 2,
  /** The trial starts at the first log in, or this many days after approval, whichever is first. */
  startsAfterDays: 14,
  /** The dashboard lists trials that end within this many days. */
  warningDays: 14,
}

/** Days after the due day that a school stays "Payment due" before it is "Overdue". */
export const graceDays = 7

export const defaultPlans: Plan[] = [
  {
    id: 'standard', name: 'Standard', price: 10000, students: 300, admins: 2,
    features: [
      { text: 'Students, teachers, parents and classes' },
      { text: 'Lessons, homework and scores', soon: true },
      { text: 'Announcements' },
      { text: 'Import students from a file' },
      { text: 'Email support' },
    ],
  },
  {
    id: 'plus', name: 'Plus', price: 15000, students: 800, admins: 5,
    features: [{ text: 'Parent and teacher chat', soon: true }, { text: 'Class and subject reports', soon: true }, { text: 'Faster support' }],
  },
  {
    id: 'premium', name: 'Premium', price: 20000, students: 2000, admins: 15,
    features: [{ text: 'Help with setup and moving your data' }, { text: 'Online training for your staff' }, { text: 'Phone support' }],
  },
]
