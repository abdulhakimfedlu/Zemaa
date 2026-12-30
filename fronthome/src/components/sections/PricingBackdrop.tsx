/** Lights and rings behind the pricing cards, so the frosted glass has something to blur. */
export function PricingBackdrop() {
  const orb =
    'absolute rounded-full bg-[radial-gradient(circle_at_35%_30%,rgb(var(--orb-light)),rgb(var(--orb-mid))_45%,rgb(var(--orb-edge))_85%)]'

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(50%_45%_at_50%_60%,rgb(var(--glow)/0.2),transparent)]" />
      <div className="absolute left-1/2 top-[58%] h-[1100px] w-[1100px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-main/25" />
      <div className="absolute left-1/2 top-[58%] h-[1400px] w-[1400px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-main/15" />
      <div className={`${orb} left-[4%] top-[36%] h-44 w-44 lg:left-[7%]`} />
      <div className={`${orb} left-[58%] top-[62%] h-56 w-56 lg:top-[58%]`} />
      <div className={`${orb} right-[3%] top-[84%] h-36 w-36 lg:right-[7%] lg:top-[34%]`} />
    </div>
  )
}
