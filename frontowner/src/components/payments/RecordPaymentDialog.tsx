import { recordPayment } from '../../api/ownerApi'
import { billing } from '../../data/plans'
import { dayOf, formatMoney } from '../../lib/format'
import { addMonths } from '../../lib/subscription'
import { amountOf, paymentRules } from '../../lib/payments'
import { showToast } from '../../lib/toast'
import { useForm } from '../../lib/useForm'
import type { SchoolSummary } from '../../types'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { TextField } from '../ui/Fields'
import { Notice } from '../ui/Notice'

type RecordPaymentDialogProps = { school: SchoolSummary; onClose: () => void }

/** Only writes down a payment that already arrived. It moves no money. */
export function RecordPaymentDialog({ school, onClose }: RecordPaymentDialogProps) {
  const today = dayOf(new Date())
  // One period after the day this payment was due, so paying early loses no free days.
  const due = school.nextDueOn && school.nextDueOn > today ? school.nextDueOn : today
  // The amount is today's price of the plan. Payments already recorded keep theirs.
  const form = useForm({ amount: String(school.price), paidOn: today, nextDueOn: addMonths(due, billing.months), reference: '' }, paymentRules)

  return (
    <Dialog title="Record payment" onClose={onClose}>
      <p className="mb-5 mt-3 leading-6 text-soft">Write down a payment you received from {school.name}. The {school.planName} plan is {formatMoney(school.price)} {billing.period}.</p>
      <form
        noValidate
        onSubmit={(event) =>
          form.submit(event, async ({ amount, ...values }) => {
            await recordPayment(school.id, { ...values, amount: amountOf(amount) })
            showToast('Payment recorded')
            onClose()
          })
        }
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField form={form} name="amount" label="Amount in Birr" />
          <TextField form={form} name="reference" label="Receipt number" hint="You can leave this empty." />
          <TextField form={form} name="paidOn" label="Date paid" type="date" />
          <TextField form={form} name="nextDueOn" label="Next payment due" type="date" />
        </div>
        {form.problem && (
          <div className="mt-4">
            <Notice tone="stopped" role="alert">
              {form.problem}
            </Notice>
          </div>
        )}
        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" look="main" busy={form.busy}>
            Save payment
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
