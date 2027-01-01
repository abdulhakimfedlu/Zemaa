import { count } from '../../lib/format'
import type { Room } from '../../types'
import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'
import { EmptyState } from '../ui/States'

export function ClassCards({ rooms }: { rooms: Room[] }) {
  if (rooms.length === 0) return <EmptyState title="No classes yet" text="Your school adds your classes and subjects. Ask the school if one is missing." />

  return (
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
      {rooms.map((room, index) => (
        <li key={room.id} className={`rise rise-${Math.min(index + 1, 5)}`}>
          <Link
            to={`/classes/${room.id}`}
            className="group flex h-full items-center gap-4 rounded-2xl border border-line bg-panel p-5 transition duration-300 hover:-translate-y-1 hover:border-line-strong"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-medium tracking-tight">{room.className}</span>
              <span className="mt-1 block text-soft">{room.subject || 'You are the homeroom teacher'}</span>
              <span className="mt-3 flex flex-wrap items-center gap-2 text-sm text-faint">
                {count(room.students, 'student')}
                {room.homeroom && room.subject && <span className="rounded-full border border-line-strong px-2.5 py-0.5 text-soft">Homeroom</span>}
              </span>
            </span>
            <Icon name="arrow" className="h-5 w-5 text-faint transition group-hover:translate-x-1 group-hover:text-main" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
