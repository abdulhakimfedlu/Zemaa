import { useEffect, useRef, type ReactNode } from 'react'
import { sendDue } from '../../api/attendanceApi'
import { getMe } from '../../api/teacherApi'
import { useData } from '../../lib/useData'
import { Link } from '../ui/Link'
import { Logo } from '../ui/Logo'
import { ThemeToggle } from '../ui/ThemeToggle'
import { BottomMenu, SideMenu } from './Menu'
import { NotificationBell } from './NotificationBell'

export function AppLayout({ path, children }: { path: string; children: ReactNode }) {
  const main = useRef<HTMLElement>(null)
  const { data } = useData(getMe)
  const school = data?.school ?? 'Your school'

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [path])

  // SIMULATED: sends the waiting messages to parents. The backend does this by itself.
  useEffect(() => {
    sendDue()
    const timer = window.setInterval(() => sendDue(), 5000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="lg:pl-[272px]">
      <button
        type="button"
        onClick={() => main.current?.focus()}
        className="fixed left-4 top-0 z-50 -translate-y-full rounded-full bg-accent px-5 py-3 font-medium text-on-accent focus:translate-y-4"
      >
        Skip to content
      </button>

      <aside className="fixed inset-y-0 left-0 hidden w-[272px] flex-col overflow-y-auto border-r border-line bg-panel p-4 lg:flex">
        <Link to="/" aria-label="Home" className="mb-5 flex min-h-11 items-center px-3">
          <Logo />
        </Link>
        <div className="mb-4 rounded-xl border border-line bg-tint px-4 py-3">
          <p className="break-words text-lg font-medium leading-6 tracking-tight">{school}</p>
          <p className="text-sm text-faint">{data?.name ?? 'Teacher'}</p>
        </div>
        <SideMenu path={path} unread={data?.unreadChats ?? 0} />
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-panel px-4 py-3 sm:px-8">
        <span className="min-w-0 truncate font-medium lg:hidden">{school}</span>
        <div className="ml-auto flex gap-2 sm:gap-3">
          <ThemeToggle />
          <NotificationBell />
        </div>
      </header>

      <main ref={main} tabIndex={-1} className="mx-auto max-w-[1240px] px-4 pb-28 pt-6 outline-none sm:px-8 lg:py-10">
        {children}
      </main>
      <BottomMenu path={path} unread={data?.unreadChats ?? 0} />
    </div>
  )
}
