import { findPlan, priceText } from '../../data/plans'
import { formatDate } from '../../lib/format'
import type { Payment } from '../../types'
import { Button } from '../ui/Button'
import { TextLink } from '../ui/Link'
import { Notice } from '../ui/Notice'

type LatestPaymentProps = {
  payment: Payment
  busy: boolean
  /** The browser would not open the new tab. */
  blocked: boolean
  onCheck: () => void
  onRetry: () => void
}

const money = (payment: Payment) => priceText({ ...findPlan(payment.plan), price: payment.amount })

/** What happened to the newest payment. */
export function LatestPayment({ payment, busy, blocked, onCheck, onRetry }: LatestPaymentProps) {
  const { status, problem, reference, planName, checkoutUrl, checking } = payment

  if (status === 'Paid') {
    return (
      <Notice>
        <p className="font-medium">
          Paid: {money(payment)} for {planName}.
        </p>
        <p>
          Reference {reference}, {formatDate(payment.paidAt!)}. Next payment {formatDate(payment.nextPaymentOn!)}.
        </p>
        <TextLink to={`/payments/receipt/${reference}`}>View receipt</TextLink>
      </Notice>
    )
  }

  if (status === 'Failed' || status === 'Cancelled') {
    return (
      <Notice tone={status === 'Failed' ? 'stopped' : 'plain'}>
        <p className="mb-3">{problem ?? (status === 'Failed' ? 'The payment did not go through.' : 'You cancelled the payment.')}</p>
        <Button onClick={onRetry} busy={busy}>
          Try again
        </Button>
      </Notice>
    )
  }

  return (
    <Notice tone="pending">
      {checking && <p className="font-medium">Checking payment...</p>}
      {problem && <p>{problem}</p>}
      {checkoutUrl ? <p>We are still checking. Do not pay again yet.</p> : !problem && <p>The payment is still pending.</p>}
      {blocked && checkoutUrl && <p>Your browser blocked the new tab. Use “Open Chapa”.</p>}
      <div className="mt-3 flex flex-wrap gap-3">
        {checkoutUrl && (
          <a
            href={checkoutUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-6 font-medium hover:bg-tint-strong"
          >
            Open Chapa
          </a>
        )}
        {!checking && (
          <Button onClick={onCheck} busy={busy}>
            Check again
          </Button>
        )}
      </div>
    </Notice>
  )
}
