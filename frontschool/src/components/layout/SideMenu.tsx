import { getSchool } from '../../api/schoolApi'
import { count } from '../../lib/format'
import { useData } from '../../lib/useData'
import { StatusLabel } from '../ui/StatusLabel'
import { setSession } from '../../lib/session'
import { navigate } from '../../lib/router'
import { Icon, type IconName } from '../ui/Icon'
import { Link } from '../ui/Link'

const items: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Dashboard', icon: 'dashboard' },
  { to: '/students', label: 'Students', icon: 'students' },
  { to: '/teachers', label: 'Teachers', icon: 'teachers' },
  { to: '/classes', label: 'Classes', icon: 'classes' },
  { to: '/announcements', label: 'Announcements', icon: 'announcements' },
  { to: '/payments', label: 'Payments', icon: 'payments' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
]

const itemStyle = 'flex min-h-11 w-full items-center gap-3 rounded-xl px-4 text-left transition-colors'
const quiet = 'text-soft hover:bg-tint hover:text-main'

export function SideMenu({ path }: { path: string }) {
  const { data } = useData(getSchool)
  const subscription = data?.subscription
  const isCurrent = (to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`))

  function logOut() {
    setSession(null)
    navigate('/')
  }

  return (
    <nav aria-label="Main">
      {subscription && (
        <Link to="/payments" className="mb-3 flex min-h-11 flex-wrap items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm hover:bg-tint">
          {subscription.onTrial ? (
            `Free trial: ${subscription.daysLeft === 0 ? 'ends today' : `${count(subscription.daysLeft, 'day')} left`}`
          ) : (
            <>
              {subscription.plan.name} plan <StatusLabel status={subscription.status} />
            </>
          )}
        </Link>
      )}
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.to}>
            <Link to={item.to} aria-current={isCurrent(item.to) ? 'page' : undefined} className={`${itemStyle} ${isCurrent(item.to) ? 'bg-tint-strong font-medium' : quiet}`}>
              <Icon name={item.icon} />
              {item.label}
            </Link>
          </li>
        ))}
        <li className="border-t border-line pt-1">
          <button type="button" onClick={logOut} className={`${itemStyle} ${quiet}`}>
            <Icon name="logout" />
            Log out
          </button>
        </li>
      </ul>
    </nav>
  )
}
