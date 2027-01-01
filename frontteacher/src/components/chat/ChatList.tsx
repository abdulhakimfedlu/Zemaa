import { useState } from 'react'
import { formatTime } from '../../lib/format'
import type { ChatList as List, ChatRow } from '../../types'
import { Link } from '../ui/Link'
import { EmptyState } from '../ui/States'
import { field, rows } from '../ui/styles'

/** The search also finds parents without a chat, to start one. */
export function ChatList({ data, current }: { data: List; current?: string }) {
  const [search, setSearch] = useState('')
  const wanted = search.trim().toLowerCase()
  const match = (row: ChatRow) => row.title.toLowerCase().includes(wanted)
  const chats = data.chats.filter(match)
  const others = wanted || data.chats.length === 0 ? data.others.filter(match) : []

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="chat-search" className="mb-2 block font-medium">
          Search a parent or child
        </label>
        <input id="chat-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} className={field()} />
        {!wanted && data.chats.length > 0 && <p className="mt-1.5 text-sm text-faint">Search to start a new chat.</p>}
      </div>
      {chats.length > 0 && <Rows list={chats} current={current} />}
      {others.length > 0 && (
        <section aria-labelledby="new-chats">
          <h2 id="new-chats" className="mb-2 text-sm text-faint">
            Start a new chat
          </h2>
          <Rows list={others} current={current} />
        </section>
      )}
      {chats.length + others.length === 0 && <EmptyState title={wanted ? 'Nobody matches' : 'No parents yet'} text={wanted ? 'You can only write to parents of your own students.' : 'Parents appear here when the school links them to your students.'} />}
    </div>
  )
}

function Rows({ list, current }: { list: ChatRow[]; current?: string }) {
  return (
    <ul className={rows}>
      {list.map((row) => (
        <li key={row.id}>
          <Link to={`/chat/${row.id}`} aria-current={row.id === current ? 'page' : undefined} className={`flex min-h-16 items-center gap-3 px-4 py-3 -outline-offset-2 transition-colors ${row.id === current ? 'bg-tint-strong' : 'hover:bg-tint'}`}>
            <span className="min-w-0 flex-1">
              <span className={`block break-words leading-6 ${row.unread ? 'font-medium' : ''}`}>{row.title}</span>
              {row.last && (
                <span className="flex gap-3 text-sm text-faint">
                  <span className="min-w-0 flex-1 truncate">{row.last.text}</span>
                  <span className="whitespace-nowrap">{formatTime(row.last.at).split(',')[0]}</span>
                </span>
              )}
            </span>
            {row.unread > 0 && (
              <span className="min-w-6 rounded-full bg-accent px-2 text-center text-sm font-medium leading-6 text-on-accent">
                {row.unread}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
