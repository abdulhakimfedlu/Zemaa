import { useState } from 'react'
import { blockSender, unblockSender } from '../../api/ownerApi'
import { formatDateTime } from '../../lib/format'
import { required } from '../../lib/rules'
import { showToast } from '../../lib/toast'
import { useForm } from '../../lib/useForm'
import type { RequestDetails } from '../../types'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { TextAreaField } from '../ui/Fields'
import { Panel } from '../ui/Panel'

function BlockDialog({ request, onClose }: { request: RequestDetails; onClose: () => void }) {
  const form = useForm({ reason: '' }, { reason: required('Write why you are blocking this sender.') })

  return (
    <Dialog title="Block this sender?" onClose={onClose}>
      <p className="mb-5 mt-3 leading-6 text-soft">
        {request.email} and {request.personPhone} can no longer send requests. This request is not declined or deleted, and you can undo the block.
      </p>
      <form
        noValidate
        onSubmit={(event) =>
          form.submit(event, async ({ reason }) => {
            await blockSender(request.id, reason)
            showToast('Sender blocked')
            onClose()
          })
        }
      >
        <TextAreaField form={form} name="reason" label="Reason" hint="Only you see this." />
        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" look="danger" busy={form.busy}>
            Block sender
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function BlockSender({ request }: { request: RequestDetails }) {
  const [asking, setAsking] = useState(false)
  const { blocked } = request

  return (
    <Panel title="Sender">
      {blocked ? (
        <>
          <p className="leading-6">
            <span className="text-stopped">Blocked</span> on {formatDateTime(blocked.at)}.
          </p>
          <p className="mb-4 mt-1 break-words leading-6 text-soft">Reason: {blocked.reason}</p>
          <Button
            onClick={async () => {
              await unblockSender(blocked.id)
              showToast('Block removed')
            }}
          >
            Undo block
          </Button>
        </>
      ) : (
        <>
          <p className="mb-4 leading-6 text-soft">Stop this email and mobile number from sending more requests.</p>
          <Button look="danger" onClick={() => setAsking(true)}>
            Block this sender
          </Button>
        </>
      )}
      {asking && <BlockDialog request={request} onClose={() => setAsking(false)} />}
    </Panel>
  )
}
