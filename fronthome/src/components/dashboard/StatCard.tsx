import type { Stat } from '../../data/home'
import { TrendLabel } from '../ui/TrendLabel'
import { CardHeader } from './CardHeader'

export function StatCard({ stat, className = '' }: { stat: Stat; className?: string }) {
  return (
    <div className={`glass-card h-[152px] min-w-0 overflow-hidden px-4 pt-4 ${className}`}>
      <CardHeader title={stat.label} />
      <p className="mt-5 text-[28px] leading-10 tracking-[-0.04em] sm:text-[35px]">
        {stat.value}
      </p>
      <div className="mt-4">
        <TrendLabel trend={stat.trend} />
      </div>
    </div>
  )
}
