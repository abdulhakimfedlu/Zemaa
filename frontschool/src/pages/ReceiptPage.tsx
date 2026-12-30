import { getBilling } from '../api/paymentApi'
import { TestMode } from '../components/payments/TestMode'
import { Button, ButtonLink } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { formatDate } from '../lib/format'
import { useData } from '../lib/useData'
import { NotFoundPage } from './NotFoundPage'

export function ReceiptPage({ reference }: { reference: string }) {
  const result = useData(getBilling)

  return (
    <Loaded result={result} label="the receipt">
      {({ school, payments }) => {
        const payment = payments.find((item) => item.reference === reference && item.status === 'Paid')
        if (!payment) return <NotFoundPage />
        const rows = [
          ['School', school.name],
          ['Plan', `${payment.planName}, one month`],
          ['Amount', `${payment.amount.toLocaleString('en')} birr`],
          ['Reference', payment.reference],
          ['Date paid', formatDate(payment.paidAt!)],
          ['Next payment', formatDate(payment.nextPaymentOn!)],
        ]
        return (
          <>
            <PageHeader title="Receipt" text="Zema Learn">
              <TestMode />
            </PageHeader>
            <Panel>
              <dl className="divide-y divide-line">
                {rows.map(([label, value]) => (
                  <div key={label} className="flex flex-wrap justify-between gap-x-6 py-3">
                    <dt className="text-faint">{label}</dt>
                    <dd className="min-w-0 break-words font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-faint">Test payment. No real money was taken.</p>
            </Panel>
            <div className="mt-5 flex flex-wrap gap-3 print:hidden">
              <Button look="main" onClick={() => window.print()}>
                Print receipt
              </Button>
              <ButtonLink to="/payments">Back to payments</ButtonLink>
            </div>
          </>
        )
      }}
    </Loaded>
  )
}
