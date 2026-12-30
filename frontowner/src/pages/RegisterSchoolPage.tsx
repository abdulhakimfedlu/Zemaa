import { useState } from 'react'
import { getPlans, registerSchool } from '../api/ownerApi'
import { trial } from '../data/plans'
import { SchoolFields } from '../components/school/SchoolFields'
import { Button, ButtonLink } from '../components/ui/Button'
import { DetailList } from '../components/ui/DetailList'
import { SelectField, TextField } from '../components/ui/Fields'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { firstAdminRules, required, schoolRules } from '../lib/rules'
import { showToast } from '../lib/toast'
import { useData } from '../lib/useData'
import { useForm } from '../lib/useForm'
import type { School } from '../types'

const emptyForm = { name: '', type: '', city: '', address: '', phone: '', email: '', adminName: '', adminEmail: '', adminPhone: '', planId: '', licenseNumber: '' }
const back = { to: '/schools', label: 'Schools' }

export function RegisterSchoolPage() {
  const form = useForm(emptyForm, { ...schoolRules, ...firstAdminRules, licenseNumber: required('Enter the license number.'), planId: required('Choose a plan.') })
  const plans = useData(getPlans).data ?? []
  const [saved, setSaved] = useState<School | null>(null)

  if (saved) {
    return (
      <>
        <PageHeader title="School registered" back={back} />
        <Panel>
          <DetailList
            items={[
              ['School', saved.name],
              ['School code', <strong className="text-2xl font-medium tracking-wide">{saved.code}</strong>],
            ]}
          />
          <p className="my-6 max-w-[620px] leading-6 text-soft">
            {form.values.adminName} will be invited at {form.values.adminEmail} as the first admin. {saved.noTrial
              ? 'This license already had a free trial, so the school has none.'
              : `The ${trial.months} month free trial starts at the first log in, or in ${trial.startsAfterDays} days.`}
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to={`/schools/${saved.id}`} look="main">
              Open school page
            </ButtonLink>
            <Button
              onClick={() => {
                form.reset()
                setSaved(null)
              }}
            >
              Register another school
            </Button>
          </div>
        </Panel>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Register school" text="Fill in every field. You get the school code after saving." back={back} />
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) =>
          form.submit(event, async (values) => {
            setSaved(await registerSchool(values))
            showToast('School registered')
          })
        }
      >
        <Panel title="School">
          <SchoolFields form={form} />
        </Panel>
        <Panel title="License and plan">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField form={form} name="licenseNumber" label="License number" hint="Each license gets one free trial." />
            <SelectField
              form={form}
              name="planId"
              label="Plan"
              options={plans.map((plan) => ({ value: plan.id, label: `${plan.name}, up to ${plan.students} students` }))}
            />
          </div>
        </Panel>
        <Panel title="First admin">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField form={form} name="adminName" label="Full name" />
            <TextField form={form} name="adminEmail" label="Admin email" type="email" hint="The invitation goes to this address." />
            <TextField form={form} name="adminPhone" label="Admin phone" type="tel" />
          </div>
        </Panel>
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" look="main" busy={form.busy}>
            Register school
          </Button>
          <ButtonLink to="/schools">Cancel</ButtonLink>
        </div>
      </form>
    </>
  )
}
