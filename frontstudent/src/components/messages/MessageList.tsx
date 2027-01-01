import { formatDate, formatDue, senderOf } from '../../lib/format'
import type { Message } from '../../types'
import { Link } from '../ui/Link'

export function MessageList({ messages }: { messages: Message[] }) {
  return (
    <ul className="rise divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel">
      {messages.map((message) => (
        <li key={message.id}>
          <Link to={`/messages/${message.id}`} className="block px-5 py-4 -outline-offset-2 transition-colors hover:bg-tint sm:px-6">
            <span className="flex items-baseline justify-between gap-4 text-sm text-faint">
              <span className="min-w-0 break-words">{senderOf(message)}</span>
              <span className="shrink-0">{formatDate(message.at)}</span>
            </span>
            <span className="mt-0.5 flex items-start justify-between gap-4">
              <span className={`min-w-0 break-words text-lg leading-7 ${message.unread ? 'font-medium' : ''}`}>{message.title}</span>
              {message.unread && <span className="mt-0.5 shrink-0 rounded-full bg-accent px-3 text-sm font-medium leading-6 text-on-accent">Unread</span>}
            </span>
            {message.text && <span className="line-clamp-1 break-all text-soft">{message.text}</span>}
            {message.dueOn && <span className="mt-1 block text-sm text-soft">{message.done ? 'Done' : formatDue(message.dueOn)}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}
