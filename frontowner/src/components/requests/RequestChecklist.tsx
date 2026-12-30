import { useState } from 'react'
import { messageOf } from '../../api/errors'
import { approveRequest, setRequestCheck } from '../../api/ownerApi'
import { trial } from '../../data/plans'
import { showToast } from '../../lib/toast'
import type { JoinRequest, RequestChecks } from '../../types'
import { Button } from '../ui/Button'
import { Notice } from '../ui/Notice'
import { Panel } from '../ui/Panel'
import { DeclineDialog } from './DeclineDialog'

const checks: { name: keyof RequestChecks; label: string }[] = [
  { name: 'license', label: 'License checked' },
  { name: 'phone', label: 'Phone call made' },
  { name: 'person', label: 'Person confirmed' },
]

/** The three checks, and the decision they lead to. */
export function RequestChecklist({ request }: { request: JoinRequest }) {
  // Shows a tick at once, before it is saved.
  const [ticked, setTicked] = useState<Partial<RequestChecks>>({})
  const [approving, setApproving] = useState(false)
  const [declining, setDeclining] = useState(false)
  const [problem, setProblem] = useState('')
  const decided = request.status === 'Approved' || request.status === 'Declined'
  const ready = checks.every(({ name }) => request.checks[name])

  async function tick(name: keyof RequestChecks, done: boolean) {
    setProblem('')
    setTicked((current) => ({ ...current, [name]: done }))
    try {
      await setRequestCheck(request.id, name, done)
    } catch (error) {
      setTicked((current) => ({ ...current, [name]: undefined }))
      setProblem(messageOf(error))
    }
  }

  async function approve() {
    setProblem('')
    setApproving(true)
    try {
      await approveRequest(request.id)
      showToast('School approved')
    } catch (error) {
      setProblem(messageOf(error))
    }
    setApproving(false)
  }

  return (
    <Panel title="Checklist before approval">
      <fieldset disabled={decided}>
        <legend className="sr-only">Checks</legend>
        {checks.map(({ name, label }) => (
          <label key={name} className={`flex min-h-11 items-center gap-3 ${decided ? 'text-soft' : 'cursor-pointer'}`}>
            <input
              type="checkbox"
              checked={ticked[name] ?? request.checks[name]}
              onChange={(event) => tick(name, event.target.checked)}
              className="h-5 w-5 shrink-0 accent-accent"
            />
            {label}
          </label>
        ))}
      </fieldset>

      {problem && (
        <div className="mt-4">
          <Notice tone="stopped" role="alert">
            {problem}
          </Notice>
        </div>
      )}

      {!decided && (
        <>
          <p id="approve-note" className="mb-4 mt-3 leading-6 text-soft">
            {ready ? `All checks are done. Approving starts the free trial steps: the trial begins at the first log in, or ${trial.startsAfterDays} days later.` : 'Tick all three to approve this school.'}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button look="main" disabled={!ready} aria-describedby="approve-note" busy={approving} onClick={approve}>
              Approve
            </Button>
            <Button look="danger" onClick={() => setDeclining(true)}>
              Decline
            </Button>
          </div>
        </>
      )}
      {declining && <DeclineDialog request={request} onClose={() => setDeclining(false)} />}
    </Panel>
  )
}
