import type { ReactNode } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { usePath } from './lib/router'
import { useSession } from './lib/session'
import { DashboardPage } from './pages/DashboardPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LoginPage } from './pages/LoginPage'
import { NextPartPage } from './pages/NextPartPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PaymentsPage } from './pages/PaymentsPage'
import { ReceiptPage } from './pages/ReceiptPage'
import { StudentsPage } from './pages/StudentsPage'

const pages: Record<string, ReactNode> = {
  '/': <DashboardPage />,
  '/settings': <NextPartPage key="settings" title="Settings" part="B" />,
  '/classes': <NextPartPage key="classes" title="Classes" part="B" />,
  '/teachers': <NextPartPage key="teachers" title="Teachers" part="C" />,
  '/students': <StudentsPage key="students" />,
  '/payments': <PaymentsPage key="payments" />,
  '/announcements': <NextPartPage key="announcements" title="Announcements" part="D" />,
}

export default function App() {
  const path = usePath()
  const session = useSession()

  // NOT SECURE: this only chooses a screen. The backend must refuse data without a real login.
  if (!session) return path === '/forgot-password' ? <ForgotPasswordPage /> : <LoginPage />

  const receipt = path.match(/^\/payments\/receipt\/(\w+)$/)?.[1]
  const page = receipt ? <ReceiptPage key={receipt} reference={receipt} /> : pages[path]

  return <AppLayout path={receipt ? '/payments' : path}>{page ?? <NotFoundPage />}</AppLayout>
}
