import { useEffect, useRef, type ReactNode } from 'react'
import { logOut } from '../../api/studentApi'
import { showLogin } from '../../data/link'
import type { Me } from '../../types'
import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'
import { Logo } from '../ui/Logo'
import { ThemeToggle } from '../ui/ThemeToggle'
import { BottomMenu, SideMenu } from './Menu'
import { NotificationBell } from './NotificationBell'

export function AppLayout({ me, path, children }: { me: Me; path: string; children: ReactNode }) {
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [path])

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
        <Link to="/" aria-label="Home" className="mb-5 flex min-h-12 items-center px-3">
          <Logo />
        </Link>
        <SideMenu path={path} unread={me.unread} />
        <div className="mt-auto border-t border-line px-3 pb-1 pt-4">
          <p className="break-words font-medium leading-6">{me.name}</p>
          <p className="break-words text-sm text-faint">{me.className || 'No class'}</p>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line bg-ink px-4 py-2.5 sm:px-8">
        <span className="line-clamp-2 min-w-0 font-medium leading-5">{me.school}</span>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {/* With Log out there is no room for it on a phone. It is under My account too. */}
          <span className={showLogin ? 'hidden sm:block' : ''}>
            <ThemeToggle />
          </span>
          <NotificationBell />
          {showLogin && (
            <button type="button" onClick={() => logOut()} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 font-medium hover:bg-tint-strong">
              <Icon name="logout" />
              Log out
            </button>
          )}
        </div>
      </header>

      <main ref={main} tabIndex={-1} className="mx-auto max-w-[1100px] px-4 pb-32 pt-7 outline-none sm:px-8 lg:py-10">
        {children}
      </main>
      <BottomMenu path={path} unread={me.unread} />
    </div>
  )
}
