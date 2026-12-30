import { useState } from 'react'
import { combineRequests, keepBoth } from '../../api/ownerApi'
import { formatDate } from '../../lib/format'
import { showToast } from '../../lib/toast'
import type { JoinRequest, RequestDetails } from '../../types'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { TextLink } from '../ui/Link'
import { Panel } from '../ui/Panel'
import { StatusLabel } from '../ui/StatusLabel'

const rows: [string, (request: JoinRequest) => string][] = [
  ['School name', (r) => r.name],
  ['City', (r) => r.city],
  ['License number', (r) => r.licenseNumber],
  ['School phone', (r) => r.phone],
  ['Person', (r) => r.personName],
  ['Mobile', (r) => r.personPhone],
  ['Email', (r) => r.email],
  ['Sent', (r) => formatDate(r.sentAt)],
]

/** Matching requests next to this one. Only the owner decides whether they are the same school. */
export function DuplicatePanel({ request }: { request: RequestDetails }) {
  const [combining, setCombining] = useState<JoinRequest | null>(null)

  return (
    <Panel title="Possible duplicate">
      <p className="mb-4 leading-6 text-soft">Compare the requests. Nothing is combined or declined until you choose.</p>
      <div className="space-y-6">
        {request.matches.map(({ request: other, reasons }) => (
          <section key={other.id} aria-label={`Compare with ${other.name}`}>
            <p className="mb-3 text-pending">Matches by: {reasons.join(', ')}</p>
            <div className="overflow-x-auto">
              <table className="w-full table-fixed text-left text-sm">
                <thead>
                  <tr className="border-b border-line">
                    <th className="w-24 py-2 pr-3 font-medium text-faint sm:w-36">Field</th>
                    <th className="py-2 pr-3 font-medium">This request</th>
                    <th className="py-2 font-medium">
                      <TextLink to={`/requests/${other.id}`}>Other request</TextLink>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-line">
                    <th className="py-2 pr-3 font-normal text-faint">Status</th>
                    <td className="py-2 pr-3">
                      <StatusLabel status={request.status} />
                    </td>
                    <td className="py-2">
                      <StatusLabel status={other.status} />
                    </td>
                  </tr>
                  {rows.map(([label, value]) => (
                    <tr key={label} className="border-b border-line align-top">
                      <th className="py-2 pr-3 font-normal text-faint">{label}</th>
                      <td className="break-words py-2 pr-3">{value(request)}</td>
                      <td className="break-words py-2">{value(other)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button onClick={() => setCombining(other)}>Same school, combine</Button>
              <Button
                onClick={async () => {
                  await keepBoth(request.id, other.id)
                  showToast('Kept as two schools')
                }}
              >
                Different schools, keep both
              </Button>
            </div>
          </section>
        ))}
      </div>

      {combining && (
        <ConfirmDialog
          title="Combine these two requests?"
          text="One request stays: the approved one, or else the one that is not declined, or else the oldest. The messages and notes of the other move into it. The other leaves the lists but is not declined or deleted. You cannot undo this."
          confirmLabel="Combine requests"
          onClose={() => setCombining(null)}
          onConfirm={async () => {
            await combineRequests(request.id, combining.id)
            showToast('Requests combined')
          }}
        />
      )}
    </Panel>
  )
}
