import { useEffect, useRef, useState, type FormEvent } from 'react'
import { getChat, markChatSeen, reportChat, sendChat, sendChatAgain } from '../../api/chatApi'
import { formatTime } from '../../lib/format'
import { useAction } from '../../lib/useAction'
import { useData } from '../../lib/useData'
import type { ChatData } from '../../types'
import { Button } from '../ui/Button'
import { Confirm } from '../ui/Confirm'
import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'
import { EmptyState, Loaded } from '../ui/States'
import { StatusLabel } from '../ui/StatusLabel'
import { field } from '../ui/styles'

export function Conversation({ id }: { id: string }) {
  const result = useData(getChat, id)
  const unread = result.data?.unread ?? 0

  // Opening a chat is reading it. Without internet it simply stays unread.
  useEffect(() => {
    if (unread > 0) markChatSeen(id).catch(() => {})
  }, [id, unread])

  if (result.notFound) return <EmptyState title="There is nothing here" text="You can only write to parents of your own students." />
  return (
    <Loaded result={result} label="the chat">
      {(chat) => <Open chat={chat} />}
    </Loaded>
  )
}

function Open({ chat }: { chat: ChatData }) {
  const [text, setText] = useState('')
  const [reporting, setReporting] = useState(false)
  const { busy, problem, run } = useAction()
  const box = useRef<HTMLDivElement>(null)
  const length = chat.messages.length

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [length])

  async function send(event: FormEvent) {
    event.preventDefault()
    if (text.trim() && (await run(() => sendChat(chat.id, text)))) setText('')
  }

  return (
    <section aria-label={chat.title} className="flex h-[calc(100dvh-190px)] min-h-[420px] flex-col overflow-hidden rounded-2xl border border-line bg-panel lg:h-[calc(100dvh-230px)]">
      <header className="flex items-center gap-2 border-b border-line px-3 py-3 sm:px-5">
        <Link to="/chat" aria-label="All chats" className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-tint-strong lg:hidden">
          <Icon name="back" />
        </Link>
        <h2 className="min-w-0 flex-1 break-words font-medium leading-6">{chat.title}</h2>
        {chat.reportedAt ? (
          <StatusLabel status="Reported" />
        ) : (
          length > 0 && (
            <button type="button" onClick={() => setReporting(true)} className="min-h-11 px-2 text-sm text-soft underline underline-offset-4 hover:text-main">
              Report
            </button>
          )
        )}
      </header>

      <div ref={box} tabIndex={0} role="log" aria-label="Messages" className="flex-1 space-y-3 overflow-y-auto p-4 -outline-offset-2 sm:p-5">
        {length === 0 && <p className="py-10 text-center leading-6 text-soft">No messages yet. Write the first one.</p>}
        {chat.messages.map((message) => {
          const mine = message.from === 'teacher'
          return (
            <div key={message.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
              <p className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 leading-6 sm:max-w-[70%] ${mine ? 'rounded-br-md bg-accent text-on-accent' : 'rounded-bl-md border border-line bg-tint'}`}>
                <span className="sr-only">{mine ? 'You: ' : 'Parent: '}</span>
                {message.text}
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm text-faint">
                {formatTime(message.at)}
                {mine && message.state !== 'Failed' && <span>{message.state}</span>}
                {message.quiet && <span>In your quiet hours</span>}
                {message.state === 'Failed' && (
                  <>
                    <span className="text-stopped">Not sent</span>
                    <button type="button" disabled={busy} onClick={() => run(() => sendChatAgain(chat.id, message.id))} className="min-h-11 text-main underline underline-offset-4">
                      Try again
                    </button>
                  </>
                )}
              </p>
            </div>
          )
        })}
      </div>

      <footer className="border-t border-line p-3 sm:p-4">
        {problem && (
          <p role="alert" className="mb-2 text-sm text-stopped">
            {problem}
          </p>
        )}
        {!chat.allowed ? (
          <p className="leading-6 text-soft">Your school's plan does not include chat.</p>
        ) : !chat.canWrite ? (
          <p className="leading-6 text-soft">This student is no longer in your class. You can read this chat, but not write.</p>
        ) : (
          <form onSubmit={send} className="flex items-end gap-2">
            <label htmlFor="chat-text" className="sr-only">
              Your message
            </label>
            <textarea
              id="chat-text"
              rows={1}
              maxLength={1000}
              placeholder="Write a message"
              value={text}
              onChange={(event) => setText(event.target.value)}
              className={`${field()} max-h-40 resize-none [field-sizing:content]`}
            />
            <Button type="submit" look="main" disabled={!text.trim()}>
              Send
            </Button>
          </form>
        )}
      </footer>

      {reporting && (
        <Confirm title="Report this chat?" action="Report" danger onConfirm={() => reportChat(chat.id)} onClose={() => setReporting(false)}>
          The whole chat is sent to your school's admin. Without a report, only you and this parent can read it.
        </Confirm>
      )}
    </section>
  )
}
