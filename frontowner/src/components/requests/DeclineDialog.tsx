import { declineRequest } from '../../api/ownerApi'
import { required } from '../../lib/rules'
import { showToast } from '../../lib/toast'
import { useForm } from '../../lib/useForm'
import type { JoinRequest } from '../../types'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { TextAreaField } from '../ui/Fields'
import { Notice } from '../ui/Notice'

export function DeclineDialog({ request, onClose }: { request: JoinRequest; onClose: () => void }) {
  const form = useForm({ reason: '' }, { reason: required('Write a reason for declining.') })

  return (
    <Dialog title={`Decline ${request.name}?`} onClose={onClose}>
      <p className="mb-5 mt-3 leading-6 text-soft">
        The school will not be added and nobody there gets access. You cannot undo this.
      </p>
      <form
        noValidate
        onSubmit={(event) =>
          form.submit(event, async ({ reason }) => {
            await declineRequest(request.id, reason)
            showToast('Request declined')
            onClose()
          })
        }
      >
        <TextAreaField form={form} name="reason" label="Reason" hint={`${request.name} will see this reason.`} />
        {form.problem && (
          <div className="mt-4">
            <Notice tone="stopped" role="alert">
              {form.problem}
            </Notice>
          </div>
        )}
        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" look="danger" busy={form.busy}>
            Decline request
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
