import { useEffect, useState } from 'react'
import { messageOf } from '../api/errors'
import { checkPayment, getBilling, offline, openBilling, startPayment } from '../api/paymentApi'
import { LatestPayment } from '../components/payments/LatestPayment'
import { PaymentHistory } from '../components/payments/PaymentHistory'
import { PlanList } from '../components/payments/PlanList'
import { StudentLimit } from '../components/payments/StudentLimit'
import { TestMode } from '../components/payments/TestMode'
import { Button } from '../components/ui/Button'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { StatusLabel } from '../components/ui/StatusLabel'
import { billing as period, findPlan, plans, priceText } from '../data/plans'
import { notifyChange } from '../lib/changes'
import { formatDate } from '../lib/format'
import { describe } from '../lib/subscription'
import type { Billing } from '../types'
import { useData } from '../lib/useData'

/** What this school pays Zema Learn. Bank transfer comes in part D. */
export function PaymentsPage() {
  const result = useData(getBilling)

  // Anything still pending is checked when the page opens. A failure shows through `result`.
  useEffect(() => {
    openBilling().then(notifyChange, () => {})
  }, [])

  const checking = result.data?.payments.some((payment) => payment.checking)
  useEffect(() => {
    if (!checking) return
    const timer = setInterval(notifyChange, 3000)
    return () => clearInterval(timer)
  }, [checking])

  return (
    <>
      <PageHeader title="Payments" text="Your plan with Zema Learn.">
        <TestMode />
      </PageHeader>
      <Loaded result={result} label="your payments">
        {(data) => <Payments data={data} />}
      </Loaded>
    </>
  )
}

function Payments({ data }: { data: Billing }) {
  const { school, payments } = data
  const subscription = describe(school, school.students)
  const { status, onTrial, daysLeft, trialEndsOn, paidUntil, plan, dueOn } = subscription
  const [picked, setPicked] = useState('')
  const [busy, setBusy] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [problem, setProblem] = useState('')

  const fits = (id: string) => school.students <= findPlan(id).students
  const chosen = [picked, plan.id, ...plans.map((item) => item.id)].find((id) => id && fits(id))
  const latest = payments[0]
  // With a Chapa page already open for it, that payment comes first.
  const waiting = latest?.status === 'Pending' && !!latest.checkoutUrl

  async function pay(planId: string) {
    setBusy(true)
    setProblem('')
    setBlocked(false)
    // Opened now, while the click still counts, so the browser allows it.
    const tab = window.open('', '_blank')
    if (tab) tab.opener = null
    try {
      const { payment, open } = await startPayment(planId)
      if (open && payment.checkoutUrl) {
        if (tab) tab.location.replace(payment.checkoutUrl)
        else setBlocked(true)
      } else tab?.close()
    } catch (error) {
      tab?.close()
      setProblem(messageOf(error))
    }
    notifyChange()
    setBusy(false)
  }

  async function check(reference: string) {
    setBusy(true)
    setProblem('')
    try {
      await checkPayment(reference)
    } catch (error) {
      setProblem(messageOf(error))
    }
    notifyChange()
    setBusy(false)
  }

  return (
    <div className="space-y-5">
      {data.offline && (
        <Notice tone="stopped" role="alert">
          {offline}
        </Notice>
      )}
      {!data.ready && (
        <Notice tone="stopped" role="alert">
          Payments are not set up: the server has no Chapa test key.
        </Notice>
      )}

      <Panel title={`${plan.name} plan`} action={<StatusLabel status={status} />}>
        <p className="text-2xl font-medium tracking-[-0.02em]">
          {priceText(plan)} <span className="text-sm text-faint">{period.period}</span>
        </p>
        <p className="mt-2 leading-6">
          {onTrial && `Your free trial ends on ${formatDate(trialEndsOn)}${daysLeft === 0 ? ', which is today' : ''}. `}
          {paidUntil ? `Next payment: ${formatDate(paidUntil)}.` : !onTrial && `Payment was due ${formatDate(dueOn)}.`}
        </p>
        <div className="mt-5">
          <StudentLimit subscription={subscription} />
        </div>
      </Panel>

      <Panel title="Choose a plan and pay">
        <PlanList students={school.students} current={plan.id} chosen={chosen ?? ''} onChoose={setPicked} />
        <div className="mt-5 space-y-4">
          <div role="status" className="empty:hidden">
            {latest && <LatestPayment payment={latest} busy={busy} blocked={blocked} onCheck={() => check(latest.reference)} onRetry={() => pay(chosen ?? latest.plan)} />}
          </div>
          {problem && (
            <Notice tone="stopped" role="alert">
              {problem}
            </Notice>
          )}
          {!chosen && <p className="text-pending">No plan has room for {school.students} students. Contact support.</p>}
          <Button look="main" busy={busy} disabled={!chosen || !data.ready || waiting} onClick={() => chosen && pay(chosen)}>
            Pay with Chapa
          </Button>
        </div>
      </Panel>

      <Panel title="Payment history">
        <PaymentHistory payments={payments} />
      </Panel>
    </div>
  )
}
