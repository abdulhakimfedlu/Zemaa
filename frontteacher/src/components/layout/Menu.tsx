import { logOut } from '../../api/teacherApi'
import { showLogin } from '../../data/demo'
import { Icon, type IconName } from '../ui/Icon'
import { Link } from '../ui/Link'

const items: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/classes', label: 'My classes', icon: 'classes' },
  { to: '/chat', label: 'Chat', icon: 'chat' },
  { to: '/account', label: 'My account', icon: 'account' },
]

const isCurrent = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`))

const itemStyle = 'flex min-h-11 w-full items-center gap-3 rounded-xl px-4 text-left transition-colors'
const quiet = 'text-soft hover:bg-tint hover:text-main'

type MenuProps = { path: string; unread: number }

/** Chats with something new, next to "Chat". */
function Unread({ number }: { number: number }) {
  if (number === 0) return null
  return (
    <span className="min-w-5 rounded-full bg-accent px-1.5 text-center text-xs font-medium leading-5 text-on-accent">
      {number}
      <span className="sr-only"> unread</span>
    </span>
  )
}

/** On the left of a computer screen. */
export function SideMenu({ path, unread }: MenuProps) {
  return (
    <nav aria-label="Main">
      <ul className="space-y-1">
        {items.map(({ to, label, icon }) => (
          <li key={to}>
            <Link to={to} aria-current={isCurrent(path, to) ? 'page' : undefined} className={`${itemStyle} ${isCurrent(path, to) ? 'bg-tint-strong font-medium' : quiet}`}>
              <Icon name={icon} />
              {label}
              {to === '/chat' && (
                <span className="ml-auto">
                  <Unread number={unread} />
                </span>
              )}
            </Link>
          </li>
        ))}
        {/* DEMO ONLY: delete with the preview page. */}
        <li className="!mt-3 border-t border-line pt-3">
          <Link to="/preview" aria-current={path === '/preview' ? 'page' : undefined} className={`${itemStyle} ${path === '/preview' ? 'bg-tint-strong font-medium' : quiet}`}>
            <Icon name="preview" />
            Demo preview
          </Link>
        </li>
        {showLogin && (
          <li className="border-t border-line pt-1">
            <button type="button" onClick={logOut} className={`${itemStyle} ${quiet}`}>
              <Icon name="logout" />
              Log out
            </button>
          </li>
        )}
      </ul>
    </nav>
  )
}

/** At the bottom of a phone, in reach of the thumb. Log out is under My account there. */
export function BottomMenu({ path, unread }: MenuProps) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-[560px] grid-cols-4">
        {items.map(({ to, label, icon }) => (
          <li key={to}>
            <Link
              to={to}
              aria-current={isCurrent(path, to) ? 'page' : undefined}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs -outline-offset-4 ${isCurrent(path, to) ? 'font-medium' : 'text-faint'}`}
            >
              <span className={`relative rounded-full px-4 py-1 transition-colors ${isCurrent(path, to) ? 'bg-tint-strong' : ''}`}>
                <Icon name={icon} />
                {to === '/chat' && (
                  <span className="absolute -top-1 right-0">
                    <Unread number={unread} />
                  </span>
                )}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
