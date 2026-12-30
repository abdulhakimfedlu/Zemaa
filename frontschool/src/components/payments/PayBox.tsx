import { useState } from 'react'
import { messageOf } from '../../api/errors'
import { confirmPayment } from '../../api/schoolApi'
import { billing, priceText } from '../../data/plans'
import { formatDate } from '../../lib/format'
import type { SubscriptionData } from '../../types'
import { Button } from '../ui/Button'
import { Notice } from '../ui/Notice'

type Step = 'start' | 'chapa' | 'checking' | 'paid' | 'failed' | 'cancelled'

export function PayBox({ subscription }: { subscription: SubscriptionData }) {
  const { payPlan, students, dueOn, onTrial, paidUntil } = subscription
  const [step, setStep] = useState<Step>('start')
  const [problem, setProblem] = useState('')
  const tooSmall = students > payPlan.students

  /* PREVIEW ONLY: these buttons stand for what the server hears from Chapa. */
  async function answer(worked: boolean) {
    setStep('checking')
    setProblem('')
    try {
      await new Promise((resolve) => setTimeout(resolve, 900))
      if (worked) await confirmPayment()
      setStep(worked ? 'paid' : 'failed')
    } catch (error) {
      setProblem(messageOf(error))
      setStep('failed')
    }
  }

  return (
    <div className="space-y-4">
      <p className="leading-6">
        {payPlan.name}: <strong className="font-medium">{priceText(payPlan)}</strong> {billing.period}.{' '}
        {paidUntil ? `Paid until ${formatDate(paidUntil)}.` : onTrial ? `Nothing is due before ${formatDate(dueOn)}.` : `It was due ${formatDate(dueOn)}.`}
      </p>

      <div role="status" className="empty:hidden">
        {step === 'checking' && <Notice>Checking payment...</Notice>}
        {step === 'paid' && <Notice>Paid. Thank you.</Notice>}
        {step === 'failed' && <Notice tone="stopped">{problem || 'The payment failed. No money was taken. Try again.'}</Notice>}
        {step === 'cancelled' && <Notice>You cancelled the payment. Nothing was taken.</Notice>}
      </div>

      {step === 'chapa' ? (
        <div className="rounded-xl border border-dashed border-line-strong p-4">
          <p className="mb-3 leading-6">Preview only: Chapa is not connected and no money moves. What should Chapa answer?</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => answer(true)}>Payment worked</Button>
            <Button onClick={() => answer(false)}>Payment failed</Button>
            <Button onClick={() => setStep('cancelled')}>Cancel</Button>
          </div>
        </div>
      ) : (
        <>
          {tooSmall && <p className="text-pending">Choose a bigger plan before you pay.</p>}
          <Button look="main" disabled={tooSmall || step === 'checking'} onClick={() => setStep('chapa')}>
            {step === 'failed' ? 'Try again' : 'Pay with Chapa'}
          </Button>
        </>
      )}
    </div>
  )
}
