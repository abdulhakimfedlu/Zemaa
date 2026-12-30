import { askSchool } from '../../api/ownerApi'
import { formatDateTime } from '../../lib/format'
import { required } from '../../lib/rules'
import { showToast } from '../../lib/toast'
import { useForm } from '../../lib/useForm'
import type { JoinRequest } from '../../types'
import { Button } from '../ui/Button'
import { TextAreaField } from '../ui/Fields'
import { Notice } from '../ui/Notice'
import { Panel } from '../ui/Panel'

export function RequestConversation({ request }: { request: JoinRequest }) {
  const form = useForm({ question: '' }, { question: required('Write your question first.') })
  const decided = request.status === 'Approved' || request.status === 'Declined'

  return (
    <Panel title="Conversation">
      <p className="leading-6 text-soft">Your question is also shown to anyone who has the registration code of {request.name}. Do not write private details.</p>

      {request.messages.length === 0 ? (
        <p className="mt-5 leading-6 text-faint">
          {decided ? 'No messages were sent.' : 'No messages yet. Ask a question if something is missing or unclear.'}
        </p>
      ) : (
        <ol aria-live="polite" className="mt-5 space-y-3">
          {request.messages.map((message) => {
            const mine = message.from === 'owner'
            return (
              <li
                key={message.id}
                className={`max-w-[85%] rounded-2xl border border-line px-4 py-3 ${mine ? 'ml-auto w-fit bg-tint-strong' : 'w-fit bg-ink'}`}
              >
                <p className="text-sm text-faint">
                  {mine ? 'You' : request.personName}, {formatDateTime(message.at)}
                </p>
                <p className="mt-1 whitespace-pre-line break-words leading-6">{message.text}</p>
              </li>
            )
          })}
        </ol>
      )}

      {decided ? (
        <p className="mt-5 border-t border-line pt-4 text-faint">This conversation is closed because the request was answered.</p>
      ) : (
        <form
          noValidate
          className="mt-6 space-y-4 border-t border-line pt-5"
          onSubmit={(event) =>
            form.submit(event, async ({ question }) => {
              await askSchool(request.id, question)
              form.reset()
              showToast('Question sent')
            })
          }
        >
          <TextAreaField form={form} name="question" label="Ask the school" />
          {form.problem && (
            <Notice tone="stopped" role="alert">
              {form.problem}
            </Notice>
          )}
          <Button type="submit" busy={form.busy}>
            Send question
          </Button>
        </form>
      )}
    </Panel>
  )
}
