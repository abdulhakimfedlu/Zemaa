import { getDashboard } from '../api/schoolApi'
import { SetupChecklist } from '../components/dashboard/SetupChecklist'
import { ButtonLink } from '../components/ui/Button'
import { TextLink } from '../components/ui/Link'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { StatusLabel } from '../components/ui/StatusLabel'
import { formatDate } from '../lib/format'
import { useData } from '../lib/useData'

const list = 'divide-y divide-line'
const row = 'flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0'
const none = 'leading-6 text-soft'

export function DashboardPage() {
  const result = useData(getDashboard)

  return (
    <>
      <PageHeader title="Dashboard" text="What needs you today, and your school at a glance." />

      <Loaded result={result} label="the dashboard">
        {({ setup, todos, totals, announcements, subscription }) => {
          const settingUp = setup.some((step) => !step.done)
          return (
            <div className="space-y-5">
              {settingUp && <SetupChecklist steps={setup} />}

              {/* While setting up, the checklist is the only thing to do. */}
              {(!settingUp || todos.length > 0) && (
                <Panel
                  title={`Needs action (${todos.length})`}
                  // One main button: the most important thing on the list.
                  action={!settingUp && todos[0] && <ButtonLink to={todos[0].to} look="main">{todos[0].action}</ButtonLink>}
                >
                  {todos.length === 0 && <p className={none}>Nothing needs you now. Join requests and missing details appear here.</p>}
                  <ul className={list}>
                    {todos.map((todo) => (
                      <li key={todo.id} className={row}>
                        <span className="min-w-0">
                          <TextLink to={todo.to}>{todo.title}</TextLink>
                          <span className="block text-sm text-faint">{todo.detail}</span>
                        </span>
                        <StatusLabel status={todo.status} />
                      </li>
                    ))}
                  </ul>
                </Panel>
              )}

              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line xl:grid-cols-4">
                {[
                  ['Students', totals.students],
                  ['Teachers', totals.teachers],
                  ['Parents', totals.parents],
                  ['Classes', totals.classes],
                ].map(([label, total]) => (
                  <div key={label} className="bg-panel p-5 sm:p-6">
                    <dt className="text-soft">{label}</dt>
                    <dd className="mt-1 text-3xl font-medium tracking-[-0.03em]">{total}</dd>
                    {label === 'Students' && (
                      <dd className="text-sm text-faint">
                        {subscription.students} of {subscription.plan.students.toLocaleString('en')} students
                      </dd>
                    )}
                  </div>
                ))}
              </dl>

              <Panel title="Latest announcements" action={<TextLink to="/announcements">See all announcements</TextLink>}>
                {announcements.length === 0 && <p className={none}>No announcements yet. Send the first one from the Announcements page.</p>}
                <ul className={list}>
                  {announcements.map((item) => (
                    <li key={item.id} className={row}>
                      <span className="min-w-0">
                        <span className="block font-medium">{item.title}</span>
                        <span className="block text-sm text-faint">To {item.audience.toLowerCase()}</span>
                      </span>
                      <span className="text-sm text-faint">{formatDate(item.sentAt)}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          )
        }}
      </Loaded>
    </>
  )
}
