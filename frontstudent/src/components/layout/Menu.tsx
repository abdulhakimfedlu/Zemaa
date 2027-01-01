import { Icon, type IconName } from '../ui/Icon'
import { Link } from '../ui/Link'

const items: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/grades', label: 'My grades', icon: 'grades' },
  { to: '/attendance', label: 'Attendance', icon: 'attendance' },
  { to: '/messages', label: 'Messages', icon: 'messages' },
  { to: '/account', label: 'My account', icon: 'account' },
]

const isCurrent = (path: string, to: string) => path === to || (to !== '/' && path.startsWith(`${to}/`))

/** The number is read out with words, and shown only when there is something. */
function Unread({ count, className }: { count: number; className: string }) {
  if (count === 0) return null
  return (
    <span className={`min-w-6 rounded-full bg-accent px-1.5 text-center text-sm font-medium leading-6 text-on-accent ${className}`}>
      {count}
      <span className="sr-only"> unread</span>
    </span>
  )
}

/** On the left of a computer screen. */
export function SideMenu({ path, unread }: { path: string; unread: number }) {
  return (
    <nav aria-label="Main">
      <ul className="space-y-1">
        {items.map(({ to, label, icon }) => (
          <li key={to}>
            <Link
              to={to}
              aria-current={isCurrent(path, to) ? 'page' : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-xl px-4 transition-colors ${isCurrent(path, to) ? 'bg-tint-strong font-medium' : 'text-soft hover:bg-tint hover:text-main'}`}
            >
              <Icon name={icon} />
              {label}
              {to === '/messages' && <Unread count={unread} className="ml-auto" />}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** At the bottom of a phone, in reach of the thumb. */
export function BottomMenu({ path, unread }: { path: string; unread: number }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-[600px] grid-cols-5">
        {items.map(({ to, label, icon }) => (
          <li key={to}>
            <Link
              to={to}
              aria-current={isCurrent(path, to) ? 'page' : undefined}
              className={`flex min-h-[68px] flex-col items-center justify-center gap-1 whitespace-nowrap text-[12.5px] -outline-offset-4 ${isCurrent(path, to) ? 'font-medium' : 'text-soft'}`}
            >
              <span className={`relative rounded-full px-4 py-1 transition-colors ${isCurrent(path, to) ? 'bg-tint-strong' : ''}`}>
                <Icon name={icon} className="h-6 w-6" />
                {to === '/messages' && <Unread count={unread} className="absolute -right-1 -top-1" />}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
