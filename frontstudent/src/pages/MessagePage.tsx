import { useEffect, useState } from 'react'
import { messageOf } from '../api/errors'
import { getMessages, openMessage, tickDone } from '../api/studentApi'
import { ButtonLink } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { EmptyState, Loaded } from '../components/ui/States'
import { fileSize, formatDate, formatDue, senderOf } from '../lib/format'
import { useData } from '../lib/useData'
import type { Message } from '../types'

export function MessagePage({ id }: { id: string }) {
  const result = useData(getMessages)
  const message = result.data?.find((item) => item.id === id)

  // Opening it marks it as read. Without internet this happens when the list loads again.
  useEffect(() => {
    if (message?.unread) openMessage(message.id)
  }, [message])

  return (
    <div className="max-w-[760px]">
      <PageHeader title={message?.title ?? 'Message'} text={message && senderOf(message)} back={{ to: '/messages', label: 'Messages' }} />
      <Loaded result={result}>
        {() =>
          message ? <Content message={message} /> : <EmptyState title="This message was removed" text="There is nothing more to read here." action={<ButtonLink to="/messages">Go to Messages</ButtonLink>} />
        }
      </Loaded>
    </div>
  )
}

function Content({ message }: { message: Message }) {
  return (
    <div className="space-y-4">
      <Panel className="rise">
        <p className="text-sm text-faint">
          {formatDate(message.at)}
          {message.edited && '. Edited'}
        </p>
        {message.text && <p className="mt-3 whitespace-pre-wrap break-words text-lg leading-8">{message.text}</p>}
        {message.file && (
          <p className="mt-5 flex items-center gap-3 rounded-xl border border-line bg-tint px-4 py-3">
            <Icon name="grades" />
            <span className="min-w-0 break-words">{message.file.name}</span>
            <span className="ml-auto shrink-0 text-sm text-faint">{fileSize(message.file.size)}</span>
          </p>
        )}
      </Panel>
      {message.dueOn && <Done message={message} dueOn={message.dueOn} />}
    </div>
  )
}

function Done({ message: { id, done }, dueOn }: { message: Message; dueOn: string }) {
  const [problem, setProblem] = useState('')

  async function tick(value: boolean) {
    setProblem('')
    try {
      await tickDone(id, value)
    } catch (failure) {
      setProblem(messageOf(failure))
    }
  }

  return (
    <Panel className="rise rise-1">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg font-medium tracking-tight">{formatDue(dueOn)}</p>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-full border border-line-strong px-5 font-medium hover:bg-tint-strong">
          <input type="checkbox" checked={done} onChange={(event) => tick(event.target.checked)} className="h-5 w-5 accent-current" />
          Done
        </label>
      </div>
      <p className="mt-3 text-sm text-faint">Only you can see this.</p>
      {problem && (
        <div className="mt-3">
          <Notice tone="stopped" role="alert">
            {problem}
          </Notice>
        </div>
      )}
    </Panel>
  )
}
