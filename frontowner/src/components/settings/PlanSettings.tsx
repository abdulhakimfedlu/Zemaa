import { useState } from 'react'
import { getPlans, updatePlan } from '../../api/ownerApi'
import { billing } from '../../data/plans'
import { formatMoney } from '../../lib/format'
import { required } from '../../lib/rules'
import { showToast } from '../../lib/toast'
import { useData } from '../../lib/useData'
import { useForm } from '../../lib/useForm'
import type { Plan } from '../../types'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { TextAreaField, TextField } from '../ui/Fields'
import { Notice } from '../ui/Notice'
import { Panel } from '../ui/Panel'
import { Loaded } from '../ui/States'

/** Written at the end of a feature that is not built yet. */
const soonMark = ' (coming soon)'

const wholeNumber = (value: string) => (/^\d+$/.test(value.replace(/[,\s]/g, '')) && Number(value.replace(/[,\s]/g, '')) > 0 ? undefined : 'Enter a whole number above 0.')
const numberOf = (value: string) => Number(value.replace(/[,\s]/g, ''))

function EditPlanDialog({ plan, onClose }: { plan: Plan; onClose: () => void }) {
  const form = useForm(
    {
      name: plan.name,
      price: String(plan.price),
      students: String(plan.students),
      admins: String(plan.admins),
      features: plan.features.map((feature) => feature.text + (feature.soon ? soonMark : '')).join('\n'),
    },
    { name: required('Enter the name.'), price: wholeNumber, students: wholeNumber, admins: wholeNumber, features: required('Write at least one feature.') },
  )

  return (
    <Dialog title={`Edit ${plan.name}`} onClose={onClose}>
      <p className="mb-5 mt-3 leading-6 text-soft">A new price counts from each school's next payment. Payments already made do not change.</p>
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) =>
          form.submit(event, async (values) => {
            const features = values.features
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line) => (line.toLowerCase().endsWith(soonMark) ? { text: line.slice(0, -soonMark.length), soon: true } : { text: line }))
            await updatePlan(plan.id, { name: values.name, price: numberOf(values.price), students: numberOf(values.students), admins: numberOf(values.admins), features })
            showToast('Plan saved')
            onClose()
          })
        }
      >
        <TextField form={form} name="name" label="Name" />
        <TextField form={form} name="price" label={`Price in Birr ${billing.period}`} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField form={form} name="students" label="Student limit" />
          <TextField form={form} name="admins" label="School admins" />
        </div>
        <TextAreaField form={form} name="features" label="Features" hint={`One per line. End a line with${soonMark} if it is not built yet.`} />
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" look="main" busy={form.busy}>
            Save plan
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function PlanSettings() {
  const result = useData(getPlans)
  const [editing, setEditing] = useState<Plan | null>(null)

  return (
    <Panel title="Plans and prices">
      <Loaded result={result} label="the plans">
        {(plans) => (
          <ul className="divide-y divide-line">
            {plans.length === 0 && <li className="leading-6 text-soft">No plans yet.</li>}
            {plans.map((plan) => (
              <li key={plan.id} className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1 basis-[240px]">
                  <p className="font-medium">
                    {plan.name}, {formatMoney(plan.price)} {billing.period}
                  </p>
                  <p className="text-sm text-soft">
                    Up to {plan.students.toLocaleString('en')} students, {plan.admins} school admins
                  </p>
                  <p className="mt-1 text-sm text-faint">{plan.features.map((feature) => feature.text + (feature.soon ? soonMark : '')).join(', ')}</p>
                </div>
                <Button aria-label={`Edit the ${plan.name} plan`} onClick={() => setEditing(plan)}>
                  Edit
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Loaded>
      {editing && <EditPlanDialog plan={editing} onClose={() => setEditing(null)} />}
    </Panel>
  )
}
