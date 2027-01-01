import type { Reason } from '../../types'
import { StatusLabel } from '../ui/StatusLabel'

/** "You told the school: Sick", with the answer. The other parent of the child sees no note. */
export function ReasonLine({ reason: { reason, mine, state } }: { reason: Reason }) {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span className="text-soft">
        {mine ? 'You told the school' : 'Reason'}: <span className="text-main">{reason}</span>
      </span>
      <StatusLabel status={state} />
    </span>
  )
}
