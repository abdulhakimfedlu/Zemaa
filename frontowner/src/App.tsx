import type { ReactNode } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { Toaster } from './components/ui/Toaster'
import { requestTabs } from './lib/requestTabs'
import { usePath } from './lib/router'
import { DashboardPage } from './pages/DashboardPage'
import { EditSchoolPage } from './pages/EditSchoolPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PaymentsPage } from './pages/PaymentsPage'
import { RegisterSchoolPage } from './pages/RegisterSchoolPage'
import { RequestPage } from './pages/RequestPage'
import { RequestsPage } from './pages/RequestsPage'
import { SchoolPage } from './pages/SchoolPage'
import { SchoolsPage } from './pages/SchoolsPage'
import { SettingsPage } from './pages/SettingsPage'

/** Chooses the page for an address such as /schools/school-1/edit. */
function pageFor(path: string): ReactNode {
  const [section, id, tab, ...rest] = path.split('/').filter(Boolean)
  if (rest.length > 0) return <NotFoundPage />

  if (section === 'schools' && id) {
    if (id === 'new' && !tab) return <RegisterSchoolPage />
    if (tab === 'edit') return <EditSchoolPage key={id} id={id} />
    return tab ? <NotFoundPage /> : <SchoolPage key={id} id={id} />
  }
  if (tab) return <NotFoundPage />

  if (section === 'requests') {
    const listed = requestTabs.find((item) => item.slug === (id ?? ''))
    if (listed) return <RequestsPage status={listed.status} />
    return <RequestPage key={id} id={id ?? ''} />
  }
  if (id) return <NotFoundPage />

  if (!section) return <DashboardPage />
  if (section === 'schools') return <SchoolsPage />
  if (section === 'payments') return <PaymentsPage />
  if (section === 'settings') return <SettingsPage />
  return <NotFoundPage />
}

/*
 * NO LOGIN YET: anyone who opens this address sees the owner area.
 * LoginPage, ForgotPasswordPage and lib/session.ts are ready but not connected.
 * Connect them, with a real check in the backend, before putting this online.
 */
export default function App() {
  const path = usePath()

  return (
    <>
      <AppLayout path={path}>{pageFor(path)}</AppLayout>
      <Toaster />
    </>
  )
}
