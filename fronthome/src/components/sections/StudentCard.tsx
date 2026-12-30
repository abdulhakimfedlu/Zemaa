import type { sampleStudents } from '../../data/sections'
import { Icon } from '../ui/Icon'

type Student = (typeof sampleStudents)[number]

/** One student's record, with the person behind every entry. */
export function StudentCard({ student }: { student: Student }) {
  return (
    <div className="box h-full rounded-3xl border border-main/20 bg-gradient-to-b from-card-top to-card-end p-6 sm:p-8">
      <div className="flex items-center gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-main text-contrast">
          <Icon name="students" className="h-6 w-6" />
        </span>
        <div>
          <p className="text-lg font-medium leading-6 tracking-tight">{student.name}</p>
          <p className="text-main/60">{student.group}</p>
        </div>
        <span className="ml-auto rounded-full border border-main/25 px-3 py-1 text-sm">Active</span>
      </div>

      <ol className="mt-7 border-t border-main/10 pt-6">
        {student.entries.map((entry) => (
          <li key={entry.fact} className="group relative flex gap-4 pb-6 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-[5px] top-3 w-px bg-main/20 group-last:hidden"
            />
            <span
              aria-hidden="true"
              className="relative mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border-2 border-main bg-contrast group-last:bg-main"
            />
            <span className="min-w-0 flex-1">
              <span className="block font-medium tracking-tight">{entry.fact}</span>
              <span className="text-sm text-main/60">{entry.by}</span>
            </span>
            <span className="shrink-0 text-sm leading-6 text-main/60">{entry.when}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
