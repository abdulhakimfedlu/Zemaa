import { useState } from 'react'
import { messageOf } from '../../api/errors'
import { choosePlan } from '../../api/schoolApi'
import { billing, plans, priceText } from '../../data/plans'
import type { SubscriptionData } from '../../types'
import { Button } from '../ui/Button'
import { Notice } from '../ui/Notice'

export function PlanList({ subscription }: { subscription: SubscriptionData }) {
  const { students, plan: current } = subscription
  const [busy, setBusy] = useState('')
  const [problem, setProblem] = useState('')

  async function choose(id: string) {
    setBusy(id)
    setProblem('')
    try {
      await choosePlan(id)
    } catch (error) {
      setProblem(messageOf(error))
    }
    setBusy('')
  }

  return (
    <>
      {problem && (
        <div className="mb-4">
          <Notice tone="stopped" role="alert">
            {problem}
          </Notice>
        </div>
      )}
      <ul className="grid gap-4 xl:grid-cols-3">
        {plans.map((plan, index) => {
          const chosen = plan.id === current.id
          const tooSmall = students > plan.students
          return (
            <li key={plan.id} className={`flex flex-col rounded-2xl border p-5 ${chosen ? 'border-accent' : 'border-line'}`}>
              <h3 className="text-lg font-medium">{plan.name}</h3>
              <p className="mt-2 text-2xl font-medium tracking-[-0.02em]">
                {priceText(plan)} <span className="text-sm text-faint">{billing.period}</span>
              </p>
              <ul className="mb-5 mt-4 space-y-1.5 border-t border-line pt-4 text-sm leading-6 text-soft">
                {index > 0 && <li className="font-medium text-main">Everything in {plans[index - 1].name}, and:</li>}
                <li>Up to {plan.students.toLocaleString('en')} students</li>
                <li>{plan.admins} school admins</li>
                {plan.extras.map((extra) => (
                  <li key={extra.text}>
                    {extra.text}
                    {extra.soon && <span className="text-faint"> (coming soon)</span>}
                  </li>
                ))}
              </ul>
              <div className="mt-auto">
                {tooSmall ? (
                  <p className="leading-6 text-pending">
                    Too small: you have {students} students, and {plan.name} is for up to {plan.students}.
                  </p>
                ) : chosen ? (
                  <p className="flex min-h-11 items-center font-medium">Your plan</p>
                ) : (
                  <Button busy={busy === plan.id} onClick={() => choose(plan.id)} className="w-full">
                    Choose {plan.name}
                  </Button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
