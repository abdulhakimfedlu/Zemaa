import { useEffect } from 'react'
import { getMe } from './api/parentApi'
import { AppLayout } from './components/layout/AppLayout'
import { PageHeader } from './components/ui/PageHeader'
import { Loaded, NotYours } from './components/ui/States'
import { useToken } from './lib/currentParent'
import { keepChild, lastChild } from './lib/lastChild'
import { usePath } from './lib/router'
import { useData } from './lib/useData'
import { HomePage } from './pages/HomePage'
import { NextPartPage } from './pages/NextPartPage'
import { NoChildrenPage } from './pages/NoChildrenPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OpeningPage } from './pages/OpeningPage'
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
  const [id, page = ''] = path.slice(1).split('/')
  const asked = me.children.find((child) => child.id === id)
  const child = asked ?? lastChild(me)

  useEffect(() => {
    if (asked) keepChild(me.id, asked.id)
  }, [me.id, asked])

  return (
    <AppLayout me={me} child={child} page={page} path={path}>
      {!child ? <NoChildrenPage name={me.name} /> : id && !asked ? <RefusedPage /> : child.paused && page ? <PausedPage /> : <Page key={child.id} me={me} child={child} page={page} />}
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

function Page({ me, child, page }: { me: Me; child: Child; page: string }) {
  switch (page) {
    case '':
      return <HomePage me={me} child={child} />
    case 'grades':
      return <NextPartPage key={page} title="Grades" text="Published marks will be here, subject by subject." />
    case 'attendance':
      return <NextPartPage key={page} title="Attendance" text="Days present, late and absent will be here, with a calendar." />
    case 'messages':
      return <NextPartPage key={page} title="Messages" text="Messages from teachers and the school will be here." />
    case 'chat':
      return <NextPartPage key={page} title="Chat" text="You will be able to write to the teachers here." />
    default:
      return <NotFoundPage />
  }
}
