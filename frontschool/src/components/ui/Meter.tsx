/** A thin bar for a part of a whole. The words beside it say the same, so it is hidden from screen readers. */
export function Meter({ part }: { part: number }) {
  return (
    <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-tint-strong">
      <div className="grow h-full rounded-full bg-main" style={{ width: `${Math.min(1, part) * 100}%` }} />
    </div>
  )
}
