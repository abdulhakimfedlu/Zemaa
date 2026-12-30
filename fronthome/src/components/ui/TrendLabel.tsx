import type { Trend } from '../../data/home'
import { Icon } from './Icon'

export function TrendLabel({ trend }: { trend: Trend }) {
  const up = trend.direction === 'up'

  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-white/70">
      <Icon
        name={up ? 'trendUp' : 'trendDown'}
        className="h-3.5 w-3.5 text-white"
      />
      <span>
        <span className="font-medium text-white">{trend.value}</span> from last term
      </span>
    </span>
  )
}
