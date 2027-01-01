import { getMe } from './api/studentApi'
import { AppLayout } from './components/layout/AppLayout'
import { Loaded } from './components/ui/States'
import { showLogin } from './data/link'
import { usePath } from './lib/router'
import { useSession } from './lib/session'
import { useData } from './lib/useData'
import { useIdleLogout } from './lib/useIdleLogout'
import { AccountPage } from './pages/AccountPage'
import { AttendancePage } from './pages/AttendancePage'
import { FirstPasswordPage } from './pages/FirstPasswordPage'
import { GradesPage } from './pages/GradesPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MessagePage } from './pages/MessagePage'
import { MessagesPage } from './pages/MessagesPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OpeningPage } from './pages/OpeningPage'
import { PausedPage } from './pages/PausedPage'
import { SubjectPage } from './pages/SubjectPage'
import type { Me } from './types'

/** `id` and `more` are the next parts of the address, such as /grades/term-1/mathematics-9a. */
function pageAt(path: string, me: Me) {
  const [page, id = '', more, ...rest] = path.slice(1).split('/')
  if (rest.length > 0) return <NotFoundPage />
  if (page === '' && !id) return <HomePage me={me} />
  if (page === 'account' && !id) return <AccountPage me={me} />
  if (page === 'grades') return more ? <SubjectPage address={`${id}/${more}`} /> : <GradesPage term={id} />
  if (more !== undefined) return <NotFoundPage />
  if (page === 'attendance') return <AttendancePage term={id} />
  if (page === 'messages') {
    if (id === '') return <MessagesPage tab="all" />
    return id === 'teachers' || id === 'school' ? <MessagesPage tab={id} /> : <MessagePage key={id} id={id} />
  }
  return <NotFoundPage />
}

export default function App() {
  const { token, note } = useSession()
  if (token) return <LoggedIn key={token} />
  return showLogin ? <LoginPage note={note} /> : <OpeningPage />
}

/** The server decides what opens. This only chooses the screen. */
function LoggedIn() {
  const path = usePath()
  const result = useData(getMe)
  useIdleLogout()

  if (result.code === 'paused') return <PausedPage onRetry={result.retry} />
  if (result.code === 'new-password') return <FirstPasswordPage />
  if (!result.data) {
    return (
      <main className="mx-auto max-w-[640px] px-4 py-10">
        <Loaded result={result}>{() => null}</Loaded>
      </main>
    )
  }
  return (
    <AppLayout me={result.data} path={path}>
      {pageAt(path, result.data)}
    </AppLayout>
  )
}
