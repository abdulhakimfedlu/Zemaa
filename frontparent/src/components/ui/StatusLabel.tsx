import type { ReasonState } from '../../types'

/* Color is only for status, and the word is always shown with it. */
const colors: Record<ReasonState, string> = {
  Sent: 'border-pending/40 bg-pending/10 text-pending',
  Accepted: 'border-active/40 bg-active/10 text-active',
  'Not accepted': 'border-stopped/40 bg-stopped/10 text-stopped',
}

export function StatusLabel({ status }: { status: ReasonState }) {
  return <span className={`inline-block whitespace-nowrap rounded-full border px-3 py-0.5 text-sm font-medium ${colors[status]}`}>{status}</span>
}
