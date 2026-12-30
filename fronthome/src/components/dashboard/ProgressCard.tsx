import { progress } from '../../data/home'

export function ProgressCard() {
  return (
    <div className="glass-card h-[240px] px-[18px] pt-4">
      <div className="flex items-center justify-between text-base font-medium">
        Progress
        <span className="rounded-full bg-main px-2.5 text-[10px] leading-[22px] text-contrast">
          {progress.badge}
        </span>
      </div>
      <div className="mt-3 flex h-[120px] items-end justify-between pl-6">
        {progress.bars.map((height, index) => (
          <span key={index} className="flex w-1 flex-col gap-1" style={{ height: `${height}%` }}>
            <i className="h-2.5 shrink-0 rounded-full bg-main/80" />
            <i className="flex-1 rounded-full bg-main/35" />
          </span>
        ))}
      </div>
    </div>
  )
}
