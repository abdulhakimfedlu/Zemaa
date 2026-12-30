import { progress } from '../../data/home'

export function ProgressCard() {
  return (
    <div className="glass-card h-[240px] px-[18px] pt-4">
      <div className="flex items-center justify-between text-base font-medium">
        Progress
        <span className="rounded-full bg-white px-2.5 text-[10px] leading-[22px] text-black">
          {progress.badge}
        </span>
      </div>
      <div className="mt-3 flex h-[120px] items-end justify-between pl-6">
        {progress.bars.map((height, index) => (
          <span key={index} className="flex w-1 flex-col gap-1" style={{ height: `${height}%` }}>
            <i className="h-2.5 shrink-0 rounded-full bg-white/80" />
            <i className="flex-1 rounded-full bg-white/35" />
          </span>
        ))}
      </div>
    </div>
  )
}
