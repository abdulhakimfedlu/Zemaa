import type { Answers } from '../../api/requestApi'
import { planFor } from '../../data/plans'
import { stepNames } from '../../data/register'
import { textLink } from '../form/styles'

type SummaryProps = { answers: Answers; fileName: string; onEdit: (step: number) => void }

export function Summary({ answers: a, fileName, onEdit }: SummaryProps) {
  const groups: [string, string][][] = [
    [
      ['School name', a.schoolName], ['Type', a.schoolType], ['Levels', a.levels.join(', ')], ['City', a.city],
      ['Sub-city or area', a.area], ['School phone', a.schoolPhone], ['Website or social page', a.website || 'None'],
    ],
    [['Students', a.students], ['Teachers', a.teachers], ['License number', a.licenseNumber], ['License file', fileName], ['Plan', planFor(a.plan, a.students)?.name ?? 'Not chosen']],
    [['Full name', a.fullName], ['Position', a.position], ['Work email', a.email], ['Mobile number', a.mobile]],
  ]

  return (
    <div className="space-y-6">
      {groups.map((rows, step) => (
        <section key={step} className="border-b border-main/10 pb-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-medium">{stepNames[step]}</h3>
            <button type="button" onClick={() => onEdit(step)} aria-label={`Edit ${stepNames[step]}`} className={`${textLink} min-h-11 px-2`}>
              Edit
            </button>
          </div>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-sm text-main/60">{label}</dt>
                <dd className="break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
