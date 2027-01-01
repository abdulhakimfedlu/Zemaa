import type { SetupStep } from '../../types'
import { ButtonLink } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Meter } from '../ui/Meter'
import { Panel } from '../ui/Panel'
import { StatusLabel } from '../ui/StatusLabel'

/** Shown after the first login until all five are done. */
export function SetupChecklist({ steps }: { steps: SetupStep[] }) {
  const done = steps.filter((step) => step.done).length
  const current = steps.find((step) => !step.done)

  return (
    <Panel title={`Set up your school: ${done} of ${steps.length} done`}>
      <div className="mb-5">
        <Meter part={done / steps.length} />
      </div>
      <ol className="divide-y divide-line">
        {steps.map((step, index) => (
          <li key={step.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line-strong text-sm">
              {step.done ? <Icon name="check" className="h-4 w-4" /> : index + 1}
            </span>
            <span className="min-w-0 flex-1 basis-[200px]">
              <span className="block font-medium">{step.title}</span>
              <span className="block text-sm text-faint">{step.text}</span>
            </span>
            {step === current ? (
              <ButtonLink to={step.to} look="main">
                Start
              </ButtonLink>
            ) : (
              <StatusLabel status={step.done ? 'Done' : 'To do'} />
            )}
          </li>
        ))}
      </ol>
    </Panel>
  )
}
