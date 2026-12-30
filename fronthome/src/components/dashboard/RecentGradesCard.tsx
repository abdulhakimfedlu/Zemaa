import { recentGrades } from '../../data/home'
import { Icon } from '../ui/Icon'
import { CardHeader } from './CardHeader'

export function RecentGradesCard() {
  return (
    <div className="glass-card h-[280px] px-3.5 pt-4">
      <CardHeader title="Recent Grades" />
      <ul className="mt-3 border-t border-white/10 pt-2.5">
        {recentGrades.map((item) => (
          <li key={item.work} className="flex h-11 items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.14]">
              <Icon name="assignment" />
            </span>
            <span className="text-[11px] leading-4">
              {item.work}
              <span className="block text-[10px] text-white/45">{item.score}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
