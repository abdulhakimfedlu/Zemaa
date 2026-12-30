import { averageScores } from '../../data/home'
import { TrendLabel } from '../ui/TrendLabel'

export function AverageScoresCard() {
  return (
    <div className="glass-card hidden h-[300px] min-w-0 overflow-hidden px-5 pt-4 sm:block">
      <div className="flex items-center gap-3 border-b border-white/[0.07] pb-3 text-[10px]">
        <span className="mr-auto text-[13px] font-medium">Average Scores</span>
        <span className="flex items-center gap-1.5">
          <i className="h-3 w-3 rounded bg-white" /> This term
        </span>
        <span className="flex items-center gap-1.5">
          <i className="h-3 w-3 rounded bg-white/25" /> Last term
        </span>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span className="text-[26px] leading-8 tracking-[-0.03em]">{averageScores.average}</span>
        <span className="hidden lg:block">
          <TrendLabel trend={averageScores.trend} />
        </span>
      </div>
      <div className="mt-1 flex h-[130px] items-end justify-between">
        {averageScores.subjects.map((subject, index) => (
          <div key={index} className="flex h-full items-end gap-0.5">
            <i className="w-3 bg-gradient-to-b from-white to-white/60" style={{ height: `${subject.thisTerm}%` }} />
            <i className="w-3 bg-white/20" style={{ height: `${subject.lastTerm}%` }} />
          </div>
        ))}
      </div>
    </div>
  )
}
