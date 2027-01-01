import { getHome } from '../api/studentApi'
import { NewList } from '../components/home/NewList'
import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState, Loaded } from '../components/ui/States'
import { firstName, formatDate, formatDue } from '../lib/format'
import { useData } from '../lib/useData'
import type { Me, MessageRow } from '../types'

const toItem = (message: MessageRow) => ({
  id: message.id,
  top: `${message.subject}, ${message.teacher}`,
  title: message.title,
  detail: message.dueOn && formatDue(message.dueOn),
})

export function HomePage({ me }: { me: Me }) {
  const result = useData(getHome)

  return (
    <>
      <PageHeader title={`Hello, ${firstName(me.name)}`} tab="Home" text={[me.className, me.school].filter(Boolean).join(', ')} />
      <Loaded result={result}>
        {({ unread, due, marks, announcement, left }) =>
          unread.length + due.length + marks.length === 0 && !announcement ? (
            <EmptyState title="Nothing new" text={left ? 'You are no longer in a class. You can still read your old grades.' : 'You have seen everything. New marks and messages appear here.'} />
          ) : (
            <div className="space-y-4">
              <NewList step={1} title="New messages" icon="messages" to="/messages" items={unread.map(toItem)} />
              <NewList step={2} title="Due soon" icon="attendance" to="/messages" items={due.map(toItem)} />
              <NewList
                step={3}
                title="New marks"
                icon="grades"
                to="/grades"
                items={marks.map((mark) => ({ id: mark.id, top: `${mark.subject}, ${formatDate(mark.at)}`, title: mark.work, detail: mark.updated ? `${mark.mark}. Updated` : mark.mark }))}
              />
              <NewList
                step={4}
                title="From your school"
                icon="news"
                to="/messages"
                items={announcement ? [{ id: announcement.id, top: formatDate(announcement.at), title: announcement.title, detail: announcement.text }] : []}
              />
            </div>
          )
        }
      </Loaded>
    </>
  )
}
