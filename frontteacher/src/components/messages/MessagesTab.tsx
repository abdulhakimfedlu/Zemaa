import { useState } from 'react'
import { getMessages, removeMessage } from '../../api/messagesApi'
import { fileSize, formatDate, formatTime } from '../../lib/format'
import { useData } from '../../lib/useData'
import type { MessagesData } from '../../types'
import { Button } from '../ui/Button'
import { Confirm } from '../ui/Confirm'
import { Icon } from '../ui/Icon'
import { EmptyState, Loaded } from '../ui/States'
import { MessageForm } from './MessageForm'

/** "new", the id of the message being changed, or nothing. */
type Writing = string | null

export function MessagesTab({ room }: { room: string }) {
  const result = useData(getMessages, room)
  const [writing, setWriting] = useState<Writing>(null)
  const [removing, setRemoving] = useState<MessagesData['list'][number] | null>(null)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[560px] leading-6 text-soft">For the whole class. Students and their parents can read a message, but nobody can answer here.</p>
        {writing !== 'new' && (
          <Button look="main" onClick={() => setWriting('new')}>
            New message
          </Button>
        )}
      </div>
      {writing === 'new' && <MessageForm room={room} onClose={() => setWriting(null)} />}

      <Loaded result={result} label="the messages">
        {({ list, students }) =>
          list.length === 0 ? (
            <EmptyState title="No messages yet" text="For example: Read page 40 before Monday." />
          ) : (
            <ul className="space-y-3">
              {list.map((message, index) => (
                <li key={message.id} className={`rise rise-${Math.min(index, 5)}`}>
                  {writing === message.id ? (
                    <MessageForm room={room} message={message} onClose={() => setWriting(null)} />
                  ) : (
                    <article className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
                      <h3 className="break-words text-lg font-medium tracking-tight">{message.title}</h3>
                      <p className="mt-0.5 text-sm text-faint">
                        {formatTime(message.sentAt)}
                        {message.editedAt && ', Edited'}
                      </p>
                      <p className="mt-3 whitespace-pre-wrap break-words leading-6">{message.text}</p>
                      <div className="mt-3 flex flex-wrap gap-2 empty:hidden">
                        {message.dueOn && <span className="rounded-full border border-line-strong px-3 py-1 text-sm">Due {formatDate(message.dueOn)}</span>}
                        {message.file && (
                          <span className="inline-flex min-w-0 items-center gap-2 rounded-full border border-line-strong px-3 py-1 text-sm">
                            <Icon name="file" className="h-4 w-4" />
                            <span className="truncate">{message.file.name}</span>
                            <span className="whitespace-nowrap text-faint">{fileSize(message.file.size)}</span>
                          </span>
                        )}
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                        <span className="text-sm text-soft">
                          Seen by {message.seen} of {students}
                        </span>
                        <span className="flex gap-2">
                          <Button aria-label={`Edit ${message.title}`} onClick={() => setWriting(message.id)}>
                            Edit
                          </Button>
                          <Button look="danger" aria-label={`Remove ${message.title}`} onClick={() => setRemoving(message)}>
                            Remove
                          </Button>
                        </span>
                      </div>
                    </article>
                  )}
                </li>
              ))}
            </ul>
          )
        }
      </Loaded>

      {removing && (
        <Confirm title={`Remove “${removing.title}”?`} action="Remove" danger onConfirm={() => removeMessage(room, removing.id)} onClose={() => setRemoving(null)}>
          Students and parents can no longer read it. This cannot be undone.
        </Confirm>
      )}
    </div>
  )
}
