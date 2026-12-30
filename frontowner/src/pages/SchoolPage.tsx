import { getSchool } from '../api/ownerApi'
import { SchoolPayments } from '../components/payments/SchoolPayments'
import { SchoolActions } from '../components/school/SchoolActions'
import { DetailList } from '../components/ui/DetailList'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { StatusLabel } from '../components/ui/StatusLabel'
import { formatDate } from '../lib/format'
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
          {school.status === 'Pending' && (
            <div className="mb-5">
              <Notice tone="pending">
                Waiting for {school.adminName} to accept the invitation. The school becomes Active after that.
              </Notice>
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
                  ['School code', <span className="font-medium tracking-wide">{school.code}</span>],
                ]}
              />
            </Panel>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
              <Panel title="Payment">
                <DetailList
                  items={[
                    ['Status', <StatusLabel status={school.paymentStatus} />],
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
