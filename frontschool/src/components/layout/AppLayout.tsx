import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getSchool } from '../../api/schoolApi'
import { useData } from '../../lib/useData'
import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'
import { Logo } from '../ui/Logo'
import { ThemeToggle } from '../ui/ThemeToggle'
import { MenuDrawer } from './MenuDrawer'
import { NotificationBell } from './NotificationBell'
import { PaymentBar } from './PaymentBar'
import { SchoolName } from './SchoolName'
import { SideMenu } from './SideMenu'

export function AppLayout({ path, children }: { path: string; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const main = useRef<HTMLElement>(null)
  const { data } = useData(getSchool)
  const school = data?.school.name ?? 'Your school'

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
        <Link to="/" aria-label="Dashboard" className="mb-5 flex min-h-11 items-center px-3">
          <Logo />
        </Link>
        <SchoolName name={school} />
        <SideMenu path={path} />
      </aside>

      <div className="sticky top-0 z-30 bg-panel">
        <header className="flex items-center gap-2 border-b border-line px-4 py-3 sm:gap-3 sm:px-8">
          <Link to="/" aria-label="Dashboard" className="flex min-h-11 min-w-0 items-center lg:hidden">
            {/* On a phone the school's name takes the logo's place beside the mark. */}
            <span className="hidden sm:block">
              <Logo />
            </span>
            <span className="truncate font-medium sm:hidden">{school}</span>
          </Link>
          <div className="ml-auto flex gap-2 sm:gap-3">
            <ThemeToggle />
            <NotificationBell />
          </div>
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line-strong lg:hidden"
          >
            <Icon name="menu" />
          </button>
        </header>
        <PaymentBar subscription={data?.subscription} />
      </div>
      {menuOpen && <MenuDrawer path={path} school={school} onClose={() => setMenuOpen(false)} />}

      <main ref={main} tabIndex={-1} className="mx-auto max-w-[1240px] px-4 py-7 outline-none sm:px-8 sm:py-10">
        {/* A new key for each page, so it eases in. */}
        <div key={path} className="rise">
          {children}
        </div>
      </main>
    </div>
  )
}
