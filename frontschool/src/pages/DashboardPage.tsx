import { getDashboard } from '../api/schoolApi'
import { ActionList } from '../components/dashboard/ActionList'
import { ClassSizes } from '../components/dashboard/ClassSizes'
import { LatestAnnouncements } from '../components/dashboard/LatestAnnouncements'
import { PlanCard } from '../components/dashboard/PlanCard'
import { SetupChecklist } from '../components/dashboard/SetupChecklist'
import { Totals } from '../components/dashboard/Totals'
import { PageHeader } from '../components/ui/PageHeader'
import { Loaded } from '../components/ui/States'
import { useData } from '../lib/useData'

function greeting() {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

export function DashboardPage() {
  const result = useData(getDashboard)
  const name = result.data?.adminName.split(' ')[0]

  return (
    <>
      <PageHeader title="Dashboard" text={`${greeting()}${name ? `, ${name}` : ''}. Here is your school today.`} />

      <Loaded result={result} label="the dashboard">
        {({ setup, todos, totals, classes, announcements, subscription }) => {
          const settingUp = setup.some((step) => !step.done)
          return (
            <div className="space-y-3 sm:space-y-5">
              {/* What needs the admin comes first. While setting up, that is the checklist. */}
              <div className="grid gap-3 sm:gap-5 xl:grid-cols-3">
                <div className="rise rise-1 grid gap-3 sm:gap-5 xl:col-span-2">
                  {settingUp && <SetupChecklist steps={setup} />}
                  {(!settingUp || todos.length > 0) && <ActionList todos={todos} mainButton={!settingUp} />}
                </div>
                <PlanCard subscription={subscription} className="rise rise-2" />
              </div>
              <Totals totals={totals} />
              <div className="grid gap-3 sm:gap-5 xl:grid-cols-3">
                <ClassSizes classes={classes} className="rise rise-4 xl:col-span-2" />
                <LatestAnnouncements announcements={announcements} className="rise rise-5" />
              </div>
            </div>
          )
        }}
      </Loaded>
    </>
  )
}
