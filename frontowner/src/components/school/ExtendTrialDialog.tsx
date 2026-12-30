import { extendTrial } from '../../api/ownerApi'
import { dayOf, formatDate } from '../../lib/format'
import { required } from '../../lib/rules'
import { showToast } from '../../lib/toast'
import { useForm } from '../../lib/useForm'
import type { SchoolSummary } from '../../types'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { TextAreaField, TextField } from '../ui/Fields'
import { Notice } from '../ui/Notice'

export function ExtendTrialDialog({ school, onClose }: { school: SchoolSummary; onClose: () => void }) {
  const end = school.trialEndsOn!
  const form = useForm(
    { newEnd: '', reason: '' },
    {
      newEnd: (value) => {
        if (!value) return 'Choose the new end date.'
        return value > end && value >= dayOf(new Date()) ? undefined : 'Choose a day after the current end and not in the past.'
      },
      reason: required('Write the reason.'),
    },
  )

  return (
    <Dialog title="Extend the free trial" onClose={onClose}>
      <p className="mb-5 mt-3 leading-6 text-soft">
        The trial of {school.name} ends {formatDate(end)}.
      </p>
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) =>
          form.submit(event, async (values) => {
            await extendTrial(school.id, values.newEnd, values.reason)
            showToast('Trial extended')
            onClose()
          })
        }
      >
        <TextField form={form} name="newEnd" label="New end date" type="date" />
        <TextAreaField form={form} name="reason" label="Reason" hint="Saved in Activity history." />
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" look="main" busy={form.busy}>
            Extend trial
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
