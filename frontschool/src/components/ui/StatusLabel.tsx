import type { PaymentStatus, SubscriptionStatus } from '../../types'

/* Color is only for status, and the word is always shown with it. */
type Status = SubscriptionStatus | PaymentStatus | 'Waiting' | 'Done' | 'To do'

const green = 'border-active/40 bg-active/10 text-active'
const amber = 'border-pending/40 bg-pending/10 text-pending'
const red = 'border-stopped/40 bg-stopped/10 text-stopped'
const grey = 'border-line-strong bg-tint text-soft'

const colors: Record<Status, string> = { Done: green, Waiting: amber, 'Free trial': grey, Active: green, 'Payment due': amber, Overdue: red, 'To do': grey, Paid: green, Pending: amber, Failed: red, Cancelled: grey }

export function StatusLabel({ status }: { status: Status }) {
  return <span className={`inline-block whitespace-nowrap rounded-full border px-3 py-0.5 text-sm ${colors[status]}`}>{status}</span>
}
