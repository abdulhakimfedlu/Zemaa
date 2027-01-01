import type { ReactNode } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { usePath } from './lib/router'
import { useTeacher } from './lib/session'
import { AccountPage } from './pages/AccountPage'
import { ChatPage } from './pages/ChatPage'
import { ClassesPage } from './pages/ClassesPage'
import { ClassPage, type ClassTab } from './pages/ClassPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PreviewPage } from './pages/PreviewPage'
import { StudentPage } from './pages/StudentPage'

const pages: Record<string, ReactNode> = {
  '/': <HomePage />,
  '/classes': <ClassesPage />,
  '/chat': <ChatPage />,
  '/account': <AccountPage />,
  '/preview': <PreviewPage />,
}

function pageFor(path: string): ReactNode {
  const student = path.match(/^\/classes\/([\w-]+)\/students\/([\w-]+)$/)
  if (student) return <StudentPage key={path} room={student[1]} student={student[2]} />
  const room = path.match(/^\/classes\/([\w-]+)(?:(\/attendance|\/messages)|(\/marks)((?:\/[\w-]+){0,2}))?$/)
  if (room) return <ClassPage key={room[1]} room={room[1]} tab={(room[2] ?? room[3] ?? '') as ClassTab} rest={room[4] ?? ''} />
  const chat = path.match(/^\/chat\/([\w-]+)$/)
  if (chat) return <ChatPage id={chat[1]} />
  return pages[path] ?? <NotFoundPage />
}

export default function App() {
  const path = usePath()
  const teacher = useTeacher()
  if (!teacher) return path === '/forgot-password' ? <ForgotPasswordPage /> : <LoginPage />
  return (
    <AppLayout key={teacher} path={path}>
      {pageFor(path)}
    </AppLayout>
  )
}
