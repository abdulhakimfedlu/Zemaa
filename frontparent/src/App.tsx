import { useEffect } from 'react'
import { getMe } from './api/parentApi'
import { AppLayout } from './components/layout/AppLayout'
import { PageHeader } from './components/ui/PageHeader'
import { Loaded, NotYours } from './components/ui/States'
import { useToken } from './lib/currentParent'
import { isDay } from './lib/format'
import { keepChild, lastChild } from './lib/lastChild'
import { usePath } from './lib/router'
import { useData } from './lib/useData'
import { AttendancePage } from './pages/AttendancePage'
import { HomePage } from './pages/HomePage'
import { NextPartPage } from './pages/NextPartPage'
import { NoChildrenPage } from './pages/NoChildrenPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OpeningPage } from './pages/OpeningPage'
import { ReasonPage } from './pages/ReasonPage'
import type { Child, Me } from './types'

export default function App() {
  const token = useToken()
  return token ? <Opened key={token} /> : <OpeningPage />
}

function Opened() {
  const result = useData(getMe)
  if (result.data) return <ParentArea me={result.data} />
  return (
    <main className="mx-auto max-w-[640px] px-4 py-10">
      <Loaded result={result}>{() => null}</Loaded>
    </main>
  )
}

/** Addresses start with the child: /student-1/grades. Without one, the last chosen child opens. */
function ParentArea({ me }: { me: Me }) {
  const path = usePath()
  const [id, page = '', part = '', ...rest] = path.slice(1).split('/')
  const asked = me.children.find((child) => child.id === id)
  const child = asked ?? lastChild(me)

  useEffect(() => {
    if (asked) keepChild(me.id, asked.id)
  }, [me.id, asked])

  return (
    <AppLayout me={me} child={child} page={page === 'reason' ? 'attendance' : page} path={path}>
      {!child ? <NoChildrenPage name={me.name} /> : id && !asked ? <RefusedPage /> : child.paused && page ? <PausedPage /> : rest.length > 0 && page !== 'grades' ? <NotFoundPage /> : <Page key={child.id} me={me} child={child} page={page} part={part} />}
    </AppLayout>
  )
}

const RefusedPage = () => (
  <>
    <PageHeader title="Not available" />
    <NotYours />
  </>
)

const PausedPage = () => <PageHeader title="Account paused" text="This school's account is paused. Please ask the school." />

/** `part` is what comes after the page: a term or a day. */
function Page({ me, child, page, part }: { me: Me; child: Child; page: string; part: string }) {
  switch (page) {
    case '':
      return <HomePage me={me} child={child} />
    case 'grades':
      return <NextPartPage key={page} title="Grades" text="Published marks will be here, subject by subject." />
    case 'attendance':
      return <AttendancePage child={child} term={part} />
    case 'reason':
      return isDay(part) ? <ReasonPage key={part} child={child} date={part} /> : <NotFoundPage />
    case 'messages':
      return <NextPartPage key={page} title="Messages" text="Messages from teachers and the school will be here." />
    case 'chat':
      return <NextPartPage key={page} title="Chat" text="You will be able to write to the teachers here." />
    default:
      return <NotFoundPage />
  }
}
