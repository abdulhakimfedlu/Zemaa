import { Link } from '../ui/Link'

const tabs = [
  { end: '', label: 'Students' },
  { end: '/attendance', label: 'Attendance' },
  { end: '/marks', label: 'Marks' },
  { end: '/messages', label: 'Class messages' },
]

export function ClassTabs({ room, current }: { room: string; current: string }) {
  return (
    // On a narrow phone the tabs scroll sideways by themselves, not the page.
    <nav aria-label="Class" className="-mx-4 mb-6 overflow-x-auto border-b border-line px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <ul className="flex sm:gap-1">
        {tabs.map(({ end, label }) => (
          <li key={label}>
            <Link
              to={`/classes/${room}${end}`}
              aria-current={current === end ? 'page' : undefined}
              className={`flex min-h-12 items-center whitespace-nowrap border-b-2 px-2.5 text-sm -outline-offset-2 transition-colors sm:px-4 sm:text-base ${current === end ? 'border-accent font-medium' : 'border-transparent text-soft hover:text-main'}`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
