import { getHome } from '../api/studentApi'
import { NewList } from '../components/home/NewList'
import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState, Loaded } from '../components/ui/States'
import { firstName, formatDate, formatDue, senderOf } from '../lib/format'
import { useData } from '../lib/useData'
import type { HomeData, Me, Message } from '../types'

const toItem = (message: Message) => ({
  id: message.id,
  to: `/messages/${message.id}`,
  top: message.from === 'school' ? formatDate(message.at) : senderOf(message),
  title: message.title,
  detail: message.dueOn ? formatDue(message.dueOn) : message.text,
})

export function HomePage({ me }: { me: Me }) {
  const result = useData(getHome)

  return (
    <>
      <PageHeader title={`Hello, ${firstName(me.name)}`} tab="Home" text={[me.className, me.school].filter(Boolean).join(', ')} />
      <Loaded result={result}>{(data) => <News data={data} />}</Loaded>
    </>
  )
}

function News({ data: { unread, due, marks, news, left } }: { data: HomeData }) {
  // Two columns on a computer. A column without news gives its place to the other.
  const columns = [
    [
      { title: 'New messages', icon: 'messages' as const, items: unread.map(toItem) },
      { title: 'From your school', icon: 'news' as const, items: news.map(toItem) },
    ],
    [
      { title: 'Due soon', icon: 'attendance' as const, items: due.map(toItem) },
      {
        title: 'New marks',
        icon: 'grades' as const,
        items: marks.map((mark) => ({
          id: mark.id,
          to: `/grades/${mark.term}/${mark.room}`,
          top: `${mark.subject}, ${formatDate(mark.at)}`,
          title: mark.work,
          detail: mark.updated ? `${mark.mark}. Updated` : mark.mark,
        })),
      },
    ],
  ]
    .map((groups) => groups.filter((group) => group.items.length > 0))
    .filter((groups) => groups.length > 0)

  if (columns.length === 0) {
    return <EmptyState title="Nothing new" text={left ? 'You are no longer in a class. You can still read your old grades.' : 'You have seen everything. New marks and messages appear here.'} />
  }
  return (
    <div className={`grid items-start gap-4 ${columns.length > 1 ? 'lg:grid-cols-2' : ''}`}>
      {columns.map((groups, column) => (
        <div key={groups[0].title} className="grid grid-cols-[minmax(0,1fr)] gap-4">
          {groups.map((group, row) => (
            <NewList key={group.title} {...group} step={column + row + 1} />
          ))}
        </div>
      ))}
    </div>
  )
}
