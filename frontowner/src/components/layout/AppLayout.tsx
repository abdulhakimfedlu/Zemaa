import { useEffect, useRef, useState, type ReactNode } from 'react'
import { sync } from '../../api/ownerApi'
import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'
import { Logo } from '../ui/Logo'
import { MenuDrawer } from './MenuDrawer'
import { NotificationBell } from './NotificationBell'
import { SideMenu } from './SideMenu'

export function AppLayout({ path, children }: { path: string; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const main = useRef<HTMLElement>(null)

  // Tabs of the same page share the first two parts of the address and keep their place.
  const page = path.split('/').slice(0, 3).join('/')
  // New requests and replies from the home page appear without a refresh.
  useEffect(() => {
    const timer = window.setInterval(() => void sync(), 4000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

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
        <Link to="/" aria-label="Zema Learn owner dashboard" className="mb-6 flex min-h-11 items-center px-3">
          <Logo />
        </Link>
        <SideMenu path={path} />
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-panel px-4 py-3 sm:px-8">
        <Link to="/" aria-label="Zema Learn owner dashboard" className="flex min-h-11 items-center lg:hidden">
          <Logo />
        </Link>
        <div className="ml-auto">
          <NotificationBell />
        </div>
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
          className="grid h-11 w-11 place-items-center rounded-full border border-line-strong lg:hidden"
        >
          <Icon name="menu" />
        </button>
      </header>
      {menuOpen && <MenuDrawer path={path} onClose={() => setMenuOpen(false)} />}

      <main ref={main} tabIndex={-1} className="mx-auto max-w-[1240px] px-4 py-7 outline-none sm:px-8 sm:py-10">
        {children}
      </main>
    </div>
  )
}
