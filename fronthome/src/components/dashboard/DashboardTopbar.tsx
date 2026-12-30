import { dashboard } from '../../data/home'
import { Icon } from '../ui/Icon'

export function DashboardTopbar() {
  return (
    <div className="flex h-[68px] items-center gap-2 border-b border-white/10 px-3 text-[11px] sm:pl-[19px]">
      <span className="glass-pill h-8 gap-2 whitespace-nowrap px-3">
        <Icon name="calendar" />
        {dashboard.period}
        <Icon name="chevron" className="h-3 w-3" />
      </span>

      <span className="glass-pill ml-auto hidden h-8 w-[234px] justify-between px-4 text-white/40 sm:flex lg:mr-11">
        <span className="truncate border-l border-white/70 pl-0.5">{dashboard.search}</span>
        <Icon name="search" className="h-3.5 w-3.5 text-white" />
      </span>

      <span className="glass-pill ml-auto h-8 w-8 justify-center sm:ml-0">
        <Icon name="inbox" className="h-3.5 w-3.5" />
      </span>
      <span className="glass-pill hidden h-8 w-8 justify-center lg:inline-flex">
        <Icon name="share" className="h-3.5 w-3.5" />
      </span>
      <span className="glass-pill hidden h-8 whitespace-nowrap px-[18px] font-medium lg:inline-flex">
        {dashboard.action}
      </span>
    </div>
  )
}
