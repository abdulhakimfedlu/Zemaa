import { getClass } from '../api/teacherApi'
import { AttendanceTab } from '../components/attendance/AttendanceTab'
import { ClassTabs } from '../components/classes/ClassTabs'
import { StudentList } from '../components/classes/StudentList'
import { MarksTab } from '../components/marks/MarksTab'
import { MessagesTab } from '../components/messages/MessagesTab'
import { PageHeader } from '../components/ui/PageHeader'
import { Loaded } from '../components/ui/States'
import { count } from '../lib/format'
import { useData } from '../lib/useData'
import { NotFoundPage } from './NotFoundPage'

export type ClassTab = '' | '/attendance' | '/marks' | '/messages'

/** `rest` is what follows the tab in the address, used by Marks. */
export function ClassPage({ room, tab, rest }: { room: string; tab: ClassTab; rest: string }) {
  const result = useData(getClass, room)
  if (result.notFound) return <NotFoundPage />

  return (
    <Loaded result={result} label="the class">
      {(data) => (
        <>
          <PageHeader
            title={data.className}
            text={`${data.subject || 'Homeroom'}, ${count(data.students, 'student')}${data.homeroom && data.subject ? '. You are the homeroom teacher.' : ''}`}
            back={{ to: '/classes', label: 'My classes' }}
          />
          <ClassTabs room={room} current={tab} />
          {tab === '' && <StudentList room={room} students={data.list} />}
          {tab === '/attendance' && <AttendanceTab room={room} />}
          {tab === '/marks' && <MarksTab room={room} path={rest} />}
          {tab === '/messages' && <MessagesTab room={room} />}
        </>
      )}
    </Loaded>
  )
}
