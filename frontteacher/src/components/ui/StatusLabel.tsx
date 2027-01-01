import type { AttendanceStatus, ReasonState } from '../../types'

export type Status = AttendanceStatus | ReasonState | 'Published' | 'Private' | 'Closed' | 'Not saved yet' | 'Sent' | 'Waiting' | 'Failed' | 'Unread' | 'Reported'

const good = 'border-active/40 bg-active/10 text-active'
const wait = 'border-pending/40 bg-pending/10 text-pending'
const bad = 'border-stopped/40 bg-stopped/10 text-stopped'
const plain = 'border-line-strong bg-tint text-soft'

/* Color is only for status, and the word is always shown with it. */
const colors: Record<Status, string> = {
  Present: good, Late: wait, Absent: bad, Excused: plain,
  Published: good, Private: plain, Closed: plain, 'Not saved yet': wait,
  Accepted: good, 'Not accepted': bad,
  Sent: good, Waiting: wait, Failed: bad, Unread: wait, Reported: wait,
}

export function StatusLabel({ status }: { status: Status }) {
  return <span className={`inline-block whitespace-nowrap rounded-full border px-3 py-0.5 text-sm ${colors[status]}`}>{status}</span>
}
