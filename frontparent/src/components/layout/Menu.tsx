import type { Child } from '../../types'
import { Icon, type IconName } from '../ui/Icon'
import { Link } from '../ui/Link'

const items: { page: string; label: string; icon: IconName; unread?: (child: Child) => number }[] = [
  { page: '', label: 'Home', icon: 'home' },
  { page: 'grades', label: 'Grades', icon: 'grades' },
  { page: 'attendance', label: 'Attendance', icon: 'attendance' },
  { page: 'messages', label: 'Messages', icon: 'messages', unread: (child) => child.unreadMessages },
  { page: 'chat', label: 'Chat', icon: 'chat', unread: (child) => child.unreadChats },
]

type MenuProps = { child: Child; page: string }

const address = (child: Child, page: string) => `/${child.id}${page && `/${page}`}`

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
export function SideMenu({ child, page: open }: MenuProps) {
  return (
    <nav aria-label="Main">
      <ul className="space-y-1">
        {items.map(({ page, label, icon, unread }) => (
          <li key={page}>
            <Link
              to={address(child, page)}
              aria-current={page === open ? 'page' : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-xl px-4 transition-colors ${page === open ? 'bg-tint-strong font-medium' : 'text-soft hover:bg-tint hover:text-main'}`}
            >
              <Icon name={icon} />
              {label}
              {unread && <Unread count={unread(child)} className="ml-auto" />}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** At the bottom of a phone, in reach of the thumb. */
export function BottomMenu({ child, page: open }: MenuProps) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-[600px] grid-cols-5">
        {items.map(({ page, label, icon, unread }) => (
          <li key={page}>
            <Link
              to={address(child, page)}
              aria-current={page === open ? 'page' : undefined}
              className={`flex min-h-[72px] flex-col items-center justify-center gap-1 whitespace-nowrap text-sm -outline-offset-4 max-[380px]:text-[13px] ${page === open ? 'font-medium' : 'text-soft'}`}
            >
              <span className={`relative rounded-full px-4 py-1 transition-colors ${page === open ? 'bg-tint-strong' : ''}`}>
                <Icon name={icon} className="h-6 w-6" />
                {unread && <Unread count={unread(child)} className="absolute -right-1 -top-1" />}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
