import { firstName } from '../../lib/format'
import type { Child, TodayStatus } from '../../types'
import { Link } from '../ui/Link'

/** The word with the color always stands in a full sentence. */
const sentences: Record<TodayStatus, (name: string) => [before: string, word: string, color: string]> = {
  Present: (name) => [`${name} is`, 'present today', 'text-active'],
  Late: (name) => [`${name} came`, 'late today', 'text-pending'],
  Absent: (name) => [`${name} was marked`, 'absent today', 'text-stopped'],
  Excused: (name) => [`${name} is`, 'excused today', ''],
  'Not taken': () => ['Attendance not taken yet', '', ''],
  'No school': () => ['No school today', '', ''],
}

/** One for each child. It says "present" only after the teacher saved the attendance. */
export function TodayCard({ child, status }: { child: Child; status: TodayStatus }) {
  const [before, word, color] = sentences[status](firstName(child.name))
  const hasStatus = word !== ''

  return (
    <Link to={`/${child.id}/attendance`} className="block h-full rounded-2xl border border-line bg-panel px-5 py-4 transition-colors hover:border-line-strong hover:bg-tint sm:px-6">
      <span className="block break-words text-soft">
        {child.name}
        <span className="text-faint">, {child.className || 'No class'}</span>
      </span>
      {child.paused ? (
        <span className="mt-1 block leading-7">This school's account is paused. Please ask the school.</span>
      ) : (
        <span className={`mt-1 block text-xl leading-8 tracking-tight ${hasStatus ? 'font-medium' : 'text-soft'}`}>
          {before} {word && <span className={color}>{word}</span>}
        </span>
      )}
    </Link>
  )
}
