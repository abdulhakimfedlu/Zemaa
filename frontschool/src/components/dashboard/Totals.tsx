import type { DashboardData } from '../../types'
import { CountUp } from '../ui/CountUp'
import { Icon, type IconName } from '../ui/Icon'
import { Link } from '../ui/Link'

const cards: { key: keyof DashboardData['totals']; label: string; icon: IconName; to: string }[] = [
  { key: 'students', label: 'Students', icon: 'students', to: '/students' },
  { key: 'teachers', label: 'Teachers', icon: 'teachers', to: '/teachers' },
  // Parents are managed from their children's pages.
  { key: 'parents', label: 'Parents', icon: 'parents', to: '/students' },
  { key: 'classes', label: 'Classes', icon: 'classes', to: '/classes' },
]

export function Totals({ totals }: { totals: DashboardData['totals'] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
      {cards.map(({ key, label, icon, to }, index) => (
        <div
          key={key}
          className={`rise rise-${index + 2} group relative rounded-2xl border border-line bg-panel p-4 transition duration-300 hover:-translate-y-1 hover:border-line-strong sm:p-6`}
        >
          <dt className="flex items-center justify-between gap-2 text-soft">
            {/* The link covers the whole card. */}
            <Link to={to} className="after:absolute after:inset-0 after:rounded-2xl">
              {label}
            </Link>
            <Icon name={icon} className="h-5 w-5 text-faint transition-colors group-hover:text-main" />
          </dt>
          <dd className="mt-4 text-4xl font-medium tabular-nums tracking-[-0.04em]">
            <CountUp to={totals[key]} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
