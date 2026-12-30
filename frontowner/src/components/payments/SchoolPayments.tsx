import { useState } from 'react'
import { deletePayment } from '../../api/ownerApi'
import { formatDate, formatMoney } from '../../lib/format'
import { showToast } from '../../lib/toast'
import type { Payment, SchoolPageData } from '../../types'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { DataTable, type Column } from '../ui/DataTable'
import { RecordPaymentDialog } from './RecordPaymentDialog'

/** Every payment of one school, latest first. */
export function SchoolPayments({ school, payments }: SchoolPageData) {
  const [recording, setRecording] = useState(false)
  const [deleting, setDeleting] = useState<Payment | null>(null)

  const columns: Column<Payment>[] = [
    { header: 'Date paid', cell: (payment) => formatDate(payment.paidOn) },
    { header: 'Amount', cell: (payment) => formatMoney(payment.amount) },
    { header: 'Next payment due', cell: (payment) => formatDate(payment.nextDueOn) },
    { header: 'Receipt number', cell: (payment) => payment.reference || <span className="text-faint">None</span> },
    {
      header: 'Mistake?',
      cell: (payment) => (
        <Button aria-label={`Delete payment of ${formatDate(payment.paidOn)}`} onClick={() => setDeleting(payment)}>
          Delete
        </Button>
      ),
    },
  ]

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-medium tracking-tight">Payment history</h2>
        <Button look="main" onClick={() => setRecording(true)}>
          Record payment
        </Button>
      </div>
      <DataTable
        caption="Payment history"
        columns={columns}
        rows={payments}
        empty={{ title: 'No payments yet', text: 'When this school pays, record the payment here.' }}
      />

      {recording && <RecordPaymentDialog school={school} onClose={() => setRecording(false)} />}
      {deleting && (
        <ConfirmDialog
          danger
          title="Delete this payment?"
          text={`The payment of ${formatMoney(deleting.amount)} from ${formatDate(deleting.paidOn)} is deleted, and the payment status of ${school.name} is worked out again. You cannot undo this.`}
          confirmLabel="Delete payment"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await deletePayment(deleting.id)
            showToast('Payment deleted')
          }}
        />
      )}
    </section>
  )
}
