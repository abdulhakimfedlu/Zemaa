import { Link } from './Link'

type Tab = { to: string; label: string; count?: number; current: boolean }

/** Each tab has its own address, so the browser's back button works. */
export function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  return (
    <nav aria-label={label} className="mb-6 overflow-x-auto border-b border-line">
      <ul className="flex gap-1">
        {tabs.map((tab) => (
          <li key={tab.to}>
            <Link
              to={tab.to}
              aria-current={tab.current ? 'page' : undefined}
              className={`flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 px-4 -outline-offset-2 ${
                tab.current ? 'border-accent font-medium' : 'border-transparent text-soft hover:text-main'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && <span className="text-sm text-faint">{tab.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
