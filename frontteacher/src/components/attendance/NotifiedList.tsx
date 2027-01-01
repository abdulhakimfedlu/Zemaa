import { sendAgain } from '../../api/attendanceApi'
import { useAction } from '../../lib/useAction'
import type { AttendanceData } from '../../types'
import { Button } from '../ui/Button'
import { Notice } from '../ui/Notice'
import { Panel } from '../ui/Panel'
import { StatusLabel } from '../ui/StatusLabel'

/** Who was told about this day, what failed, and who has nobody to tell. */
export function NotifiedList({ data }: { data: AttendanceData }) {
  const { busy, problem, run } = useAction()
  const { notified, noParent, notToldAgain, canEdit } = data

  return (
    <>
      {noParent.length > 0 && (
        <Notice tone="pending">
          No parent is linked to {noParent.join(', ')}, so nobody is notified. Ask the school to link one.
        </Notice>
      )}
      {notToldAgain.length > 0 && (
        <Notice tone="pending">
          Parents of {notToldAgain.join(', ')} already had an SMS and a correction today. No other SMS is sent, so please call them.
        </Notice>
      )}
      {notified.length > 0 && (
        <Panel title="Parents who were notified">
          <ul className="divide-y divide-line">
            {notified.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <span className="min-w-0">
                  <span className="block font-medium">{item.parent}</span>
                  <span className="block text-sm text-faint">
                    {item.student}, {item.kind.toLowerCase()}, {item.sms ? 'app and SMS' : 'app only'}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  {item.state === 'Failed' && canEdit && (
                    <Button disabled={busy} aria-label={`Send the SMS to ${item.parent} again`} onClick={() => run(() => sendAgain(item.id))}>
                      Try again
                    </Button>
                  )}
                  <StatusLabel status={item.state} />
                </span>
              </li>
            ))}
          </ul>
          {notified.some((item) => item.state === 'Failed') && <p className="mt-4 text-sm text-faint">Failed means the SMS did not arrive. The notice in the app did.</p>}
          {problem && (
            <p role="alert" className="mt-3 text-sm text-stopped">
              {problem}
            </p>
          )}
        </Panel>
      )}
    </>
  )
}
