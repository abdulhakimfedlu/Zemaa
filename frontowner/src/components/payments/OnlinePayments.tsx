import { getOnlinePayments } from '../../api/ownerApi'
import { formatDate, formatMoney } from '../../lib/format'
import { useData } from '../../lib/useData'
import type { OnlinePayment } from '../../types'
import { DataTable, type Column } from '../ui/DataTable'
import { Loaded } from '../ui/States'
import { StatusLabel } from '../ui/StatusLabel'

const columns: Column<OnlinePayment>[] = [
  { header: 'School', cell: (payment) => payment.school },
  { header: 'Plan', cell: (payment) => payment.planName },
  { header: 'Amount', cell: (payment) => formatMoney(payment.amount) },
  { header: 'Reference', cell: (payment) => payment.reference },
  { header: 'Status', cell: (payment) => <StatusLabel status={payment.status} /> },
  { header: 'Date', cell: (payment) => formatDate(payment.paidAt ?? payment.createdAt) },
  {
    header: 'Mode',
    cell: (payment) => payment.test && <span className="rounded-full border border-dashed border-line-strong px-3 py-0.5 text-sm text-soft">Test</span>,
  },
]

/** Payments schools made with Chapa. Read from the server, and never added to any total. */
export function OnlinePayments() {
  const result = useData(getOnlinePayments)

  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-medium tracking-tight">Chapa payments</h2>
      <Loaded result={result} label="Chapa payments">
        {({ payments, recorded }) => (
          <>
            <p className="mb-4 leading-6 text-soft">Total you recorded as received: {formatMoney(recorded)}. Test payments are not counted.</p>
            <DataTable caption="Chapa payments" columns={columns} rows={payments} empty={{ title: 'No Chapa payments yet', text: 'They appear here when a school starts to pay.' }} />
          </>
        )}
      </Loaded>
    </section>
  )
}
