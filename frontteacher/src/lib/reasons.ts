import type { AbsenceReason, AttendanceStatus, ReasonState } from '../types'

/** What a parent can choose from. */
export const reasonChoices = ['Sick', 'Family reason', 'Travel', 'Other']

/** The attendance decides, so a reason never says "Accepted" next to Absent, or "Sent" next to Excused. */
export function reasonState(reason: AbsenceReason, status: AttendanceStatus | undefined): ReasonState {
  if (status === 'Excused') return 'Accepted'
  return reason.answer === 'Not accepted' ? 'Not accepted' : 'Sent'
}
