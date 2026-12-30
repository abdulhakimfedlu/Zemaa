import { addRequestNote } from '../../api/ownerApi'
import { formatDateTime } from '../../lib/format'
import { required } from '../../lib/rules'
import { showToast } from '../../lib/toast'
import { useForm } from '../../lib/useForm'
import type { JoinRequest } from '../../types'
import { Button } from '../ui/Button'
import { TextAreaField } from '../ui/Fields'
import { Notice } from '../ui/Notice'
import { Panel } from '../ui/Panel'

export function RequestNotes({ request }: { request: JoinRequest }) {
  const form = useForm({ note: '' }, { note: required('Write a note first.') })

  return (
    <Panel title="Private notes">
      <p className="leading-6 text-soft">Only you can see these. The school never does.</p>
      {request.notes.length > 0 && (
        <ul className="mt-4 divide-y divide-line">
          {request.notes.map((note) => (
            <li key={note.id} className="py-3">
              <p className="whitespace-pre-line break-words leading-6">{note.text}</p>
              <p className="mt-1 text-sm text-faint">{formatDateTime(note.at)}</p>
            </li>
          ))}
        </ul>
      )}
      <form
        noValidate
        className="mt-5 space-y-4"
        onSubmit={(event) =>
          form.submit(event, async ({ note }) => {
            await addRequestNote(request.id, note)
            form.reset()
            showToast('Note saved')
          })
        }
      >
        <TextAreaField form={form} name="note" label="New note" />
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        <Button type="submit" busy={form.busy}>
          Save note
        </Button>
      </form>
    </Panel>
  )
}
