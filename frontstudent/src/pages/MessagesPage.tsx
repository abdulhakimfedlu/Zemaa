import { getMessages } from '../api/studentApi'
import { MessageList } from '../components/messages/MessageList'
import { Link } from '../components/ui/Link'
import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState, Loaded } from '../components/ui/States'
import { useData } from '../lib/useData'
import type { Message } from '../types'

export type MessageTab = 'all' | 'teachers' | 'school'

const tabs: { id: MessageTab; label: string; to: string; shows: (message: Message) => boolean }[] = [
  { id: 'all', label: 'All', to: '/messages', shows: () => true },
  { id: 'teachers', label: 'My teachers', to: '/messages/teachers', shows: (message) => message.from === 'teacher' },
  { id: 'school', label: 'School', to: '/messages/school', shows: (message) => message.from === 'school' },
]

export function MessagesPage({ tab }: { tab: MessageTab }) {
  const result = useData(getMessages)
  const { shows } = tabs.find(({ id }) => id === tab)!

  return (
    <>
      <PageHeader title="Messages" />
      <nav aria-label="Messages from" className="mb-5 grid grid-cols-[1fr_1.4fr_1fr] gap-1 rounded-full border border-line bg-panel p-1 sm:max-w-[460px]">
        {tabs.map(({ id, label, to }) => (
          <Link
            key={id}
            to={to}
            aria-current={id === tab ? 'page' : undefined}
            className={`grid min-h-12 place-items-center whitespace-nowrap rounded-full px-3 transition-colors ${id === tab ? 'bg-accent font-medium text-on-accent' : 'text-soft hover:bg-tint hover:text-main'}`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Loaded result={result}>
        {(messages) => {
          const shown = messages.filter(shows)
          return shown.length === 0 ? <EmptyState title="No messages" text="New messages appear here." /> : <MessageList messages={shown} />
        }}
      </Loaded>
    </>
  )
}
