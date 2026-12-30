import { formatDate } from '../../lib/format'
import type { Payment } from '../../types'
import { TextLink } from '../ui/Link'
import { StatusLabel } from '../ui/StatusLabel'

export function PaymentHistory({ payments }: { payments: Payment[] }) {
  if (payments.length === 0) return <p className="leading-6 text-soft">No payments yet.</p>

  return (
    <ul className="divide-y divide-line">
      {payments.map((payment) => (
        <li key={payment.reference} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
          <div className="min-w-0 flex-1 basis-[220px]">
            <p className="font-medium">
              {payment.planName}, {payment.amount.toLocaleString('en')} birr
            </p>
            <p className="break-words text-sm text-faint">
              {formatDate(payment.paidAt ?? payment.createdAt)}, {payment.reference}
            </p>
          </div>
          <StatusLabel status={payment.status} />
          {payment.status === 'Paid' && (
            <TextLink to={`/payments/receipt/${payment.reference}`} className="inline-flex min-h-11 items-center">
              Receipt
            </TextLink>
          )}
        </li>
      ))}
    </ul>
  )
}
