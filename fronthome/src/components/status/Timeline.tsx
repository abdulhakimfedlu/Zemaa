import type { RequestStatus, SchoolRequest } from '../../api/requestApi'

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** Received, Checking, Approved, Paid, with the day each step was reached. */
export function Timeline({ request }: { request: SchoolRequest }) {
  const { status, history } = request
  const stages: RequestStatus[] =
    status === 'Declined' ? ['Received', 'Checking', 'Declined'] : status === 'Cancelled' ? ['Received', 'Cancelled'] : ['Received', 'Checking', 'Approved', 'Paid']
  // A question is part of checking.
  const at = stages.indexOf(status === 'Question for you' ? 'Checking' : status)

  return (
    <ol aria-label="Request progress" className="mt-6">
      {stages.map((stage, index) => {
        const reached = index <= at
        const when = reached ? history.find((entry) => entry.status === stage)?.at : undefined
        return (
          <li key={stage} aria-current={index === at ? 'step' : undefined} className="relative flex gap-4 pb-5 last:pb-0">
            {index < stages.length - 1 && <span aria-hidden="true" className={`absolute bottom-0 left-[6px] top-5 w-0.5 ${index < at ? 'bg-main' : 'bg-main/15'}`} />}
            <span aria-hidden="true" className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 ${reached ? 'border-main' : 'border-main/30'} ${index === at ? 'bg-main' : ''}`} />
            <span className={`flex flex-1 flex-wrap justify-between gap-x-4 ${reached ? '' : 'text-main/60'}`}>
              <span className={index === at ? 'font-medium' : ''}>
                {stage}
                {index === at && status === 'Question for you' ? ': question for you' : ''}
              </span>
              <span className="text-sm text-main/60">{when ? day.format(new Date(when)) : reached ? '' : 'Not yet'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
