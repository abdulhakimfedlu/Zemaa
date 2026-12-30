import { DashboardSidebar } from './DashboardSidebar'
import { DashboardTopbar } from './DashboardTopbar'
import { EdgeLight } from './EdgeLight'
import { ProgressCard } from './ProgressCard'
import { AverageScoresCard } from './AverageScoresCard'
import { SubjectGradesCard } from './SubjectGradesCard'
import { StatCard } from './StatCard'
import { RecentGradesCard } from './RecentGradesCard'
import { dashboard, stats } from '../../data/home'

/** A picture of the product, not a working dashboard, so it is hidden from screen readers. */
export function DashboardPreview() {
  return (
    <div
      aria-hidden="true"
      className="box relative z-10 mx-auto flex h-[720px] max-w-[1122px] select-none rounded-t-3xl border border-main/[0.16] bg-contrast/50 tracking-tight backdrop-blur-2xl"
    >
      <EdgeLight />

      <DashboardSidebar />

      <div className="min-w-0 flex-1">
        <DashboardTopbar />

        <div className="flex gap-3 px-3 pt-3 sm:pl-[19px]">
          <div className="min-w-0 flex-1">
            <p className="text-lg font-medium leading-6">{dashboard.title}</p>
            <p className="mt-1 text-[11px] text-main/65">
              {dashboard.subtitle}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
              {stats.map((stat, index) => (
                <StatCard
                  key={stat.label}
                  stat={stat}
                  className={index === 2 ? 'hidden md:block' : ''}
                />
              ))}
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <SubjectGradesCard />
              <AverageScoresCard />
            </div>
          </div>

          <div className="hidden w-[248px] shrink-0 flex-col gap-3 lg:flex">
            <RecentGradesCard />
            <ProgressCard />
          </div>
        </div>
      </div>
    </div>
  )
}
