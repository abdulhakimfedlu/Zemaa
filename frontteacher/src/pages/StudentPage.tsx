import { chatId } from '../api/chatApi'
import { getStudent } from '../api/teacherApi'
import { ButtonLink } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { StatusLabel } from '../components/ui/StatusLabel'
import { count, formatDate } from '../lib/format'
import { markText, resultText } from '../lib/marks'
import { useData } from '../lib/useData'
import { NotFoundPage } from './NotFoundPage'

/** View only. The school adds, moves and removes students. */
export function StudentPage({ room, student }: { room: string; student: string }) {
  const result = useData(getStudent, `${room}|${student}`)
  if (result.notFound) return <NotFoundPage />

  return (
    <Loaded result={result} label="the student">
      {({ name, studentNumber, className, subject, attendance, notPresent, parents, works, result: total, term }) => (
        <>
          <PageHeader title={name} text={`${studentNumber}, ${className}`} back={{ to: `/classes/${room}`, label: [className, subject].filter(Boolean).join(', ') }} />
          <div className="grid items-start gap-3 sm:gap-5 lg:grid-cols-2">
            <Panel title="Attendance" className="rise">
              {attendance.days === 0 ? (
                <p className="leading-6 text-soft">No attendance has been taken yet.</p>
              ) : (
                <>
                  <dl className="grid grid-cols-4 gap-2 text-center">
                    {[
                      ['Present', attendance.present],
                      ['Absent', attendance.absent],
                      ['Late', attendance.late],
                      ['Excused', attendance.excused],
                    ].map(([label, days]) => (
                      <div key={label} className="flex flex-col-reverse rounded-xl border border-line py-3">
                        <dt className="text-sm text-faint">{label}</dt>
                        <dd className="text-2xl font-medium tabular-nums tracking-[-0.03em]">{days}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 text-sm text-faint">In the last {count(attendance.days, 'school day')} recorded.</p>
                  {notPresent.length > 0 && (
                    <ul className="mt-4 divide-y divide-line border-t border-line">
                      {notPresent.map((item) => (
                        <li key={item.date} className="flex items-center justify-between gap-3 py-3 last:pb-0">
                          {formatDate(item.date)}
                          <StatusLabel status={item.status} />
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </Panel>

            <div className="grid gap-3 sm:gap-5">
              <Panel title="Parents" className="rise rise-1">
                {parents.length === 0 && <p className="leading-6 text-soft">No parent is linked yet. The school gives parents a code.</p>}
                <ul className="divide-y divide-line">
                  {parents.map((parent) => (
                    <li key={parent.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="min-w-0">
                        <span className="block font-medium">{parent.name}</span>
                        <span className="block text-sm text-faint">{parent.relationship}</span>
                      </span>
                      <ButtonLink to={`/chat/${chatId(parent.id, student)}`} aria-label={`Message ${parent.name}`}>
                        Message
                      </ButtonLink>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel title={subject ? `${subject} marks` : 'Marks'} className="rise rise-2">
                <p className="text-2xl font-medium tabular-nums tracking-[-0.03em]">{resultText(total)}</p>
                <p className="mt-1 text-sm text-faint">{term}</p>
                {works.length > 0 && (
                  <ul className="mt-4 divide-y divide-line border-t border-line">
                    {works.map((work) => (
                      <li key={work.id} className="flex items-center justify-between gap-3 py-3 last:pb-0">
                        <span className="min-w-0">
                          <span className="block break-words">{work.name}</span>
                          <span className="block text-sm text-faint">
                            {work.part}
                            {!work.published && ', private'}
                          </span>
                        </span>
                        <span className="whitespace-nowrap tabular-nums text-soft">{typeof work.mark === 'number' ? `${work.mark} of ${work.max}` : markText(work.mark)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>
        </>
      )}
    </Loaded>
  )
}
