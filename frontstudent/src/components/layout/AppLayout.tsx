import { useEffect, useRef, type ReactNode } from 'react'
import { logOut } from '../../api/studentApi'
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
    <div className="lg:pl-[290px]">
      <button
        type="button"
        onClick={() => main.current?.focus()}
        className="fixed left-4 top-0 z-50 -translate-y-full rounded-full bg-accent px-5 py-3 font-medium text-on-accent focus:translate-y-4"
      >
        Skip to content
      </button>

      <aside className="fixed inset-y-0 left-0 hidden w-[290px] flex-col overflow-y-auto border-r border-line bg-panel p-4 lg:flex">
        <Link to="/" aria-label="Home" className="mb-5 flex min-h-12 items-center px-3">
          <Logo />
        </Link>
        <div className="mb-4 rounded-xl border border-line bg-tint px-4 py-3">
          <p className="break-words text-lg font-medium leading-6 tracking-tight">{me.school}</p>
          <p className="text-sm text-faint">{[me.name, me.className].filter(Boolean).join(', ')}</p>
        </div>
        <SideMenu path={path} />
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line bg-panel px-4 py-2.5 sm:px-8">
        <span className="line-clamp-2 min-w-0 font-medium leading-5 lg:hidden">{me.school}</span>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {/* On a phone the theme is under My account, so there is room here. */}
          <span className="hidden sm:block">
            <ThemeToggle />
          </span>
          <NotificationBell />
          <button type="button" onClick={() => logOut()} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 font-medium hover:bg-tint-strong">
            <Icon name="logout" />
            Log out
          </button>
        </div>
      </header>

      <main ref={main} tabIndex={-1} className="mx-auto max-w-[900px] px-4 pb-32 pt-7 outline-none sm:px-8 lg:py-10">
        {children}
      </main>
      <BottomMenu path={path} />
    </div>
  )
}
