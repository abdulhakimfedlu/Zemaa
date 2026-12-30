import { getDashboard } from '../api/ownerApi'
import { ButtonLink } from '../components/ui/Button'
import { TextLink } from '../components/ui/Link'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { ServerNotice } from '../components/ui/ServerNotice'
import { RequestFlags } from '../components/ui/RequestFlags'
import { StatusLabel } from '../components/ui/StatusLabel'
import { trial } from '../data/plans'
import { formatDate } from '../lib/format'
import { useData } from '../lib/useData'

const list = 'divide-y divide-line'
const row = 'flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0'
const none = 'leading-6 text-soft'

export function DashboardPage() {
  const result = useData(getDashboard)

  return (
    <>
      <PageHeader title="Dashboard" text="Your schools, new requests and payments.">
        <ButtonLink to="/requests" look="main">
          Review requests
        </ButtonLink>
      </PageHeader>

      <ServerNotice />
      <Loaded result={result} label="the dashboard">
        {({ totals, toCheck, toCollect, trialsEnding, schools }) => (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line xl:grid-cols-4">
              {[
                ['Schools', totals.schools],
                ['Active', totals.active],
                ['Free trial', totals.trial],
                ['Payments overdue', totals.overdue],
              ].map(([label, total]) => (
                <div key={label} className="bg-panel p-5 sm:p-6">
                  <dt className="text-soft">{label}</dt>
                  <dd className="mt-1 text-3xl font-medium tracking-[-0.03em]">{total}</dd>
                </div>
              ))}
            </dl>

            <div className="grid items-start gap-5 xl:grid-cols-2">
              <Panel title={`Requests to check (${toCheck.length})`}>
                {toCheck.length === 0 && <p className={none}>Nothing to check now. New requests from the home page appear here.</p>}
                <ul className={list}>
                  {toCheck.map((request) => (
                    <li key={request.id} className={row}>
                      <span>
                        <TextLink to={`/requests/${request.id}`}>{request.name}</TextLink>
                        <RequestFlags duplicate={request.matches.length > 0} blocked={!!request.blocked} />
                        <span className="block text-sm text-faint">
                          {request.city}, sent {formatDate(request.sentAt)}
                        </span>
                      </span>
                      <StatusLabel status={request.status} />
                    </li>
                  ))}
                </ul>
              </Panel>

              <Panel title={`Payments to follow up (${toCollect.length})`} action={<TextLink to="/payments">See all payments</TextLink>}>
                {toCollect.length === 0 && <p className={none}>No payment is due or overdue.</p>}
                <ul className={list}>
                  {toCollect.map((school) => (
                    <li key={school.id} className={row}>
                      <span>
                        <TextLink to={`/schools/${school.id}`}>{school.name}</TextLink>
                        {school.nextDueOn && <span className="block text-sm text-faint">Due {formatDate(school.nextDueOn)}</span>}
                      </span>
                      <StatusLabel status={school.status} />
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>

            <Panel title={`Trials ending in ${trial.warningDays} days (${trialsEnding.length})`}>
              {trialsEnding.length === 0 && <p className={none}>No free trial ends soon.</p>}
              <ul className={list}>
                {trialsEnding.map((school) => (
                  <li key={school.id} className={row}>
                    <span>
                      <TextLink to={`/schools/${school.id}`}>{school.name}</TextLink>
                      <span className="block text-sm text-faint">
                        {school.planName}, ends {formatDate(school.trialEndsOn!)}
                      </span>
                    </span>
                    <StatusLabel status={school.status} />
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel title={totals.schools > schools.length ? 'Newest schools' : 'Schools'} action={<TextLink to="/schools">See all schools</TextLink>}>
              {schools.length === 0 && <p className={none}>No schools yet. Register the first one from the Schools page.</p>}
              <ul className={list}>
                {schools.map((school) => (
                  <li key={school.id} className={row}>
                    <span>
                      <TextLink to={`/schools/${school.id}`}>{school.name}</TextLink>
                      <span className="block text-sm text-faint">
                        {school.city}, joined {formatDate(school.registeredAt)}
                      </span>
                    </span>
                    <StatusLabel status={school.status} />
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        )}
      </Loaded>
    </>
  )
}
