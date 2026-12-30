const flag = 'ml-2 inline-block whitespace-nowrap rounded-full border px-2.5 text-xs leading-5'

export function RequestFlags({ duplicate, blocked }: { duplicate: boolean; blocked: boolean }) {
  return (
    <>
      {duplicate && <span className={`${flag} border-pending/40 bg-pending/10 text-pending`}>Possible duplicate</span>}
      {blocked && <span className={`${flag} border-stopped/40 bg-stopped/10 text-stopped`}>Blocked sender</span>}
    </>
  )
}
