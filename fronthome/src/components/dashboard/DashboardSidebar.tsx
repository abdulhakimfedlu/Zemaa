import { Icon, type IconName } from '../ui/Icon'
import { Logo } from '../ui/Logo'

const items: { label: string; icon: IconName; active?: boolean; badge?: number; hasMenu?: boolean }[] = [
  { label: 'Overview', icon: 'overview', active: true },
  { label: 'Students', icon: 'students' },
  { label: 'Teachers', icon: 'teachers', hasMenu: true },
  { label: 'Parents', icon: 'parents' },
  { label: 'Registrar', icon: 'assignment' },
  { label: 'Admin', icon: 'admin', badge: 13 },
]

export function DashboardSidebar() {
  return (
    <div className="hidden w-[194px] shrink-0 border-r border-white/10 md:block">
      <div className="flex h-[68px] items-center pl-6">
        <Logo size="sm" />
      </div>
      <p className="pl-6 pt-4 text-[11px] font-medium tracking-wider">MENU</p>
      <ul className="mt-2">
        {items.map((item) => (
          <li
            key={item.label}
            className={`relative flex h-[50px] items-center gap-2.5 pl-6 text-[13px] ${
              item.active ? 'font-medium text-white' : 'text-white/55'
            }`}
          >
            {item.active && (
              <span className="absolute left-0 h-8 w-1 rounded-r-full bg-white" />
            )}
            <Icon name={item.icon} className={`h-[18px] w-[18px] ${item.active ? 'text-white' : ''}`} />
            {item.label}
            {item.hasMenu && <Icon name="chevron" className="ml-auto mr-7 h-4 w-4" />}
            {item.badge && (
              <span className="rounded-full bg-white px-2 text-[10px] font-semibold leading-[18px] text-black">
                {item.badge}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
