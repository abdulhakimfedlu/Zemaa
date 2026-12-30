import type { OnlinePayment, RequestStatus, SchoolStatus } from '../../types'

type Status = SchoolStatus | RequestStatus | OnlinePayment['status']

const colors: Record<Status, string> = {
  Active: 'border-active/40 bg-active/10 text-active',
  Approved: 'border-active/40 bg-active/10 text-active',
  'Free trial': 'border-line-strong bg-tint text-soft',
  'Payment due': 'border-pending/40 bg-pending/10 text-pending',
  New: 'border-accent bg-accent text-on-accent',
  Checking: 'border-pending/40 bg-pending/10 text-pending',
  'Waiting for school': 'border-line-strong bg-tint text-soft',
  Overdue: 'border-stopped/40 bg-stopped/10 text-stopped',
  Suspended: 'border-stopped/40 bg-stopped/10 text-stopped',
  Declined: 'border-stopped/40 bg-stopped/10 text-stopped',
  Paid: 'border-active/40 bg-active/10 text-active',
  Pending: 'border-pending/40 bg-pending/10 text-pending',
  Failed: 'border-stopped/40 bg-stopped/10 text-stopped',
  Cancelled: 'border-line-strong bg-tint text-soft',
}

export function StatusLabel({ status }: { status: Status }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border px-3 py-0.5 text-sm ${colors[status]}`}>
      {status}
    </span>
  )
}
