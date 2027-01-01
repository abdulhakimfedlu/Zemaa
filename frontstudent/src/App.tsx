import type { ReactNode } from 'react'
import { getMe } from './api/studentApi'
import { AppLayout } from './components/layout/AppLayout'
import { Loaded } from './components/ui/States'
import { usePath } from './lib/router'
import { useSession } from './lib/session'
import { useData } from './lib/useData'
import { useIdleLogout } from './lib/useIdleLogout'
import { AccountPage } from './pages/AccountPage'
import { FirstPasswordPage } from './pages/FirstPasswordPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { NextPartPage } from './pages/NextPartPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PausedPage } from './pages/PausedPage'
import type { Me } from './types'

const pages: Record<string, (me: Me) => ReactNode> = {
  '/': (me) => <HomePage me={me} />,
  '/grades': () => <NextPartPage key="grades" title="My grades" part="B" />,
  '/attendance': () => <NextPartPage key="attendance" title="Attendance" part="C" />,
  '/messages': () => <NextPartPage key="messages" title="Messages" part="C" />,
  '/account': (me) => <AccountPage me={me} />,
}

export default function App() {
  const { token, note } = useSession()
  return token ? <LoggedIn key={token} /> : <LoginPage note={note} />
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
      {pages[path]?.(result.data) ?? <NotFoundPage />}
    </AppLayout>
  )
}
