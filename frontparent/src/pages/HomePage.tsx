import { getAlerts, getHome, getToday } from '../api/parentApi'
import { AlertCard } from '../components/home/AlertCard'
import { NewList } from '../components/home/NewList'
import { TodayCard } from '../components/home/TodayCard'
import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState, Loaded } from '../components/ui/States'
import { firstName, formatDate, formatDue, isToday } from '../lib/format'
import { useData } from '../lib/useData'
import type { Child, HomeData, Me, Message } from '../types'

export function HomePage({ me, child }: { me: Me; child: Child }) {
  const today = useData(getToday)
  const alerts = useData(getAlerts).data ?? []
  const earlier = alerts.filter((alert) => !isToday(alert.date))

  return (
    <>
      <PageHeader title={`Hello, ${firstName(me.name)}`} tab="Home" />
      <section aria-labelledby="today">
        <h2 id="today" className="mb-3 text-lg font-medium tracking-tight">
          Today
        </h2>
        <Loaded result={today}>
          {(days) => (
            <ul className={`rise grid gap-3 sm:gap-4 ${me.children.length > 1 ? 'lg:grid-cols-2' : ''}`}>
              {me.children.map((item) => {
                // The alert says the same and more, so it takes the place of the short line.
                const alert = alerts.find((one) => one.child === item.id && isToday(one.date))
                return (
                  <li key={item.id}>
                    {alert ? <AlertCard child={item} alert={alert} isToday /> : <TodayCard child={item} status={days.find((day) => day.child === item.id)?.status ?? 'Not taken'} />}
                  </li>
                )
              })}
            </ul>
          )}
        </Loaded>
      </section>

      {earlier.length > 0 && (
        <section aria-labelledby="earlier" className="mt-9">
          <h2 id="earlier" className="mb-3 text-lg font-medium tracking-tight">
            Earlier absences
          </h2>
          <ul className={`grid gap-3 sm:gap-4 ${earlier.length > 1 ? 'lg:grid-cols-2' : ''}`}>
            {earlier.map((alert) => {
              const item = me.children.find((one) => one.id === alert.child)
              return item && (
                <li key={`${alert.child}${alert.date}`}>
                  <AlertCard child={item} alert={alert} isToday={false} />
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {/* The card above already says that the school is paused. */}
      {!child.paused && <NewFor child={child} />}
    </>
  )
}

function NewFor({ child }: { child: Child }) {
  const result = useData(getHome, child.id)

  return (
    <section aria-labelledby="new" className="mt-9">
      <h2 id="new" className="mb-3 text-lg font-medium tracking-tight">
        New for {firstName(child.name)}
      </h2>
      <Loaded result={result}>{(data) => <News child={child} data={data} />}</Loaded>
    </section>
  )
}

function News({ child, data: { left, marks, messages, news, due, chats } }: { child: Child; data: HomeData }) {
  const name = firstName(child.name)
  const at = (page: string) => `/${child.id}/${page}`
  const toItem = (message: Message) => ({
    id: message.id,
    to: at(`messages/${message.id}`),
    top: message.from === 'school' ? formatDate(message.at) : [message.subject, message.teacher].filter(Boolean).join(', '),
    title: message.title,
    detail: message.dueOn ? formatDue(message.dueOn) : message.text,
  })

  // Two columns on a computer. A column without news gives its place to the other.
  const columns = [
    [
      {
        title: 'New chat messages',
        icon: 'chat' as const,
        items: chats.map((chat) => ({ id: chat.id, to: at(`chat/${chat.teacherId}`), top: formatDate(chat.at), title: [chat.teacher, chat.subject].filter(Boolean).join(', '), detail: chat.text })),
      },
      { title: 'New messages', icon: 'messages' as const, items: messages.map(toItem) },
      { title: 'From the school', icon: 'news' as const, items: news.map(toItem) },
    ],
    [
      { title: 'Work due soon', icon: 'attendance' as const, items: due.map(toItem) },
      {
        title: 'New marks',
        icon: 'grades' as const,
        items: marks.map((mark) => ({
          id: mark.id,
          to: at(`grades/${mark.term}/${mark.room}`),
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
    return <EmptyState title={`Nothing new for ${name}`} text={left ? `${name} is no longer in a class. Old grades stay here.` : 'You have seen everything. New marks and messages appear here.'} />
  }
  return (
    <div className={`grid grid-cols-[minmax(0,1fr)] items-start gap-4 ${columns.length > 1 ? 'lg:grid-cols-2' : ''}`}>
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
