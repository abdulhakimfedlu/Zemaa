import { getSchool } from '../api/ownerApi'
import { SchoolPayments } from '../components/payments/SchoolPayments'
import { SchoolActions } from '../components/school/SchoolActions'
import { DetailList } from '../components/ui/DetailList'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { StatusLabel } from '../components/ui/StatusLabel'
import { billing, trial } from '../data/plans'
import { formatDate, formatMoney } from '../lib/format'
import { useData } from '../lib/useData'
import { NotFoundPage } from './NotFoundPage'

const notAdded = <span className="text-faint">Not added yet</span>

export function SchoolPage({ id }: { id: string }) {
  const result = useData(getSchool, id)
  if (result.notFound) return <NotFoundPage />

  return (
    <Loaded result={result} label="this school">
      {({ school, payments }) => (
        <>
          <PageHeader title={school.name} text={<StatusLabel status={school.status} />} back={{ to: '/schools', label: 'Schools' }}>
            <SchoolActions school={school} />
          </PageHeader>

          {school.status === 'Suspended' && (
            <div className="mb-5">
              <Notice tone="stopped">This school is suspended. Nobody in it has access until you reactivate it.</Notice>
            </div>
          )}
          {!school.firstLoginOn && (
            <div className="mb-5">
              <Notice tone="pending">
                {school.adminName} has not logged in yet. The free trial starts at the first log in, or {trial.startsAfterDays} days after approval.
              </Notice>
            </div>
          )}
          {school.noTrial && (
            <div className="mb-5">
              <Notice tone="pending">License number {school.licenseNumber} already had a free trial, so this school has none.</Notice>
            </div>
          )}

          <div className="mb-8 grid items-start gap-5 xl:grid-cols-2">
            <Panel title="Details">
              <DetailList
                items={[
                  ['School type', school.type || notAdded],
                  ['City', school.city],
                  ['Address', school.address || notAdded],
                  ['Phone', school.phone],
                  ['Email', school.email],
                  ['Registered', formatDate(school.registeredAt)],
                  ['License number', school.licenseNumber],
                  ['School code', <span className="font-medium tracking-wide">{school.code}</span>],
                ]}
              />
            </Panel>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
              <Panel title="Plan and payment">
                <DetailList
                  items={[
                    ['Status', <StatusLabel status={school.status} />],
                    ['Plan', `${school.planName}, ${formatMoney(school.price)} ${billing.period}`],
                    ['Trial ends', school.trialEndsOn ? formatDate(school.trialEndsOn) : 'No trial'],
                    ['Next payment due', school.nextDueOn ? formatDate(school.nextDueOn) : 'None'],
                  ]}
                />
              </Panel>
              <Panel title="First admin">
                <DetailList
                  items={[
                    ['Name', school.adminName],
                    ['Phone', school.adminPhone],
                    ['Email', <span className="break-all">{school.adminEmail}</span>],
                  ]}
                />
              </Panel>
            </div>
          </div>

          <SchoolPayments school={school} payments={payments} />
        </>
      )}
    </Loaded>
  )
}
