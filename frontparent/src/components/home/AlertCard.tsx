import { firstName, formatDay } from '../../lib/format'
import type { Alert, Child } from '../../types'
import { ReasonLine } from '../attendance/ReasonLine'
import { ButtonLink, CallButton } from '../ui/Button'

/** The most important thing in this app: the school marked a child absent. It goes away when the school corrects it. */
export function AlertCard({ child, alert: { date, status, reason }, isToday }: { child: Child; alert: Alert; isToday: boolean }) {
  const name = firstName(child.name)
  const day = isToday ? ' today' : ''
  const details = (
    <p className="mt-1 break-words leading-7 text-soft">
      {formatDay(date)}, {child.school}
    </p>
  )

  if (status === 'Present' || status === 'Late') {
    return (
      <section className="h-full rounded-2xl border border-active/50 bg-panel px-5 py-4 sm:px-6">
        <h3 className="text-xl font-medium leading-8 tracking-tight">
          <span className="text-active">Correction:</span> {name} was present{status === 'Late' && ', but came late'}
        </h3>
        {details}
      </section>
    )
  }

  return (
    <section className={`h-full rounded-2xl border bg-panel px-5 py-5 sm:px-6 ${status === 'Absent' ? 'border-stopped/60' : 'border-line-strong'}`}>
      <h3 className="break-words text-2xl font-medium leading-8 tracking-tight">
        {status === 'Absent' ? (
          <>
            {name} was marked <span className="text-stopped">absent{day}</span>
          </>
        ) : (
          `${name} is excused${day}`
        )}
      </h3>
      {details}
      {reason && (
        <div className="mt-3">
          <ReasonLine reason={reason} />
        </div>
      )}
      {status === 'Absent' && (
        <div className="mt-5 grid gap-3 sm:flex sm:flex-wrap">
          {!reason && (
            <ButtonLink to={`/${child.id}/reason/${date}`} look="main">
              Tell the school why
            </ButtonLink>
          )}
          <CallButton phone={child.phone} />
        </div>
      )}
    </section>
  )
}
