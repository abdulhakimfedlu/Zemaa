import { subjectGrades } from '../../data/home'
import { CardHeader } from './CardHeader'

export function SubjectGradesCard() {
  return (
    <div className="glass-card h-[300px] min-w-0 px-4 pt-4">
      <CardHeader title="Subject Grades" />
      <div className="mt-5 space-y-3.5 border-l border-white/10 bg-[linear-gradient(90deg,transparent_calc(100%-1px),rgb(255_255_255/0.07)_0)] bg-[length:25%_100%] pt-1">
        {subjectGrades.map((row) => (
          <div key={row.subject} style={{ width: `${row.grade}%` }}>
            <p className="whitespace-nowrap text-right text-[11px] leading-4">
              {row.subject} <span className="text-white/55">({row.grade}%)</span>
            </p>
            <div className="mt-1 h-[15px] bg-gradient-to-r from-white/15 to-white" />
          </div>
        ))}
      </div>
    </div>
  )
}
