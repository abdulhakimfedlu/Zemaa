import { getRequests, needsOwner } from '../../api/ownerApi'
import { useData } from '../../lib/useData'
import { Icon, type IconName } from '../ui/Icon'
import { Link } from '../ui/Link'

const items: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Dashboard', icon: 'dashboard' },
  { to: '/schools', label: 'Schools', icon: 'schools' },
  { to: '/requests', label: 'Join requests', icon: 'requests' },
  { to: '/payments', label: 'Payments', icon: 'payments' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
]

const itemStyle = 'flex min-h-11 w-full items-center gap-3 rounded-xl px-4 text-left transition-colors'

export function SideMenu({ path }: { path: string }) {
  const requests = useData(getRequests)
  const toCheck = requests.data?.filter(needsOwner).length ?? 0
  const isCurrent = (to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`))

  return (
    <nav aria-label="Main">
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              aria-current={isCurrent(item.to) ? 'page' : undefined}
              className={`${itemStyle} ${isCurrent(item.to) ? 'bg-tint-strong font-medium' : 'text-soft hover:bg-tint hover:text-main'}`}
            >
              <Icon name={item.icon} />
              {item.label}
              {item.to === '/requests' && toCheck > 0 && (
                <span className="ml-auto rounded-full bg-accent px-2.5 text-sm font-medium leading-6 text-on-accent">
                  {toCheck}
                  <span className="sr-only"> to check</span>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
