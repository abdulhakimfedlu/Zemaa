import type { DashboardData } from '../../types'
import { Link, TextLink } from '../ui/Link'
import { Meter } from '../ui/Meter'
import { Panel } from '../ui/Panel'

/** How the students are spread over the classes, and who leads each one. */
export function ClassSizes({ classes, className }: { classes: DashboardData['classes']; className?: string }) {
  const largest = Math.max(1, ...classes.map((room) => room.students))

  return (
    <Panel title="Students in each class" action={<TextLink to="/classes">See classes</TextLink>} className={className}>
      {classes.length === 0 && <p className="leading-6 text-soft">No classes yet. Add the first one from the Classes page.</p>}
      <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {classes.map((room) => (
          <li key={room.id}>
            <Link to="/classes" className="group block space-y-2">
              <span className="flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                  <span className="font-medium underline-offset-4 group-hover:underline">{room.name}</span>
                  <span className={`block text-sm ${room.teacher ? 'text-faint' : 'text-pending'}`}>{room.teacher ?? 'No homeroom teacher'}</span>
                </span>
                <span className="text-lg font-medium tabular-nums">
                  {room.students}
                  <span className="sr-only"> students</span>
                </span>
              </span>
              <Meter part={room.students / largest} />
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
