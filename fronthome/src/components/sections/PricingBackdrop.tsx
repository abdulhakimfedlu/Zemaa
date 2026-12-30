const orb =
  'float absolute rounded-full bg-[radial-gradient(circle_at_35%_30%,rgb(var(--orb-light)),rgb(var(--orb-mid))_45%,rgb(var(--orb-edge))_85%)]'

/* A negative delay starts each ball at a different point of its path */
const orbs = [
  { place: 'left-[4%] top-[36%] h-44 w-44 lg:left-[7%]', delay: '0s' },
  { place: 'left-[58%] top-[62%] h-56 w-56 lg:top-[58%]', delay: '-4s' },
  { place: 'right-[3%] top-[84%] h-36 w-36 lg:right-[7%] lg:top-[34%]', delay: '-7s' },
]

const rings = [
  { size: 'h-[1100px] w-[1100px]', line: 'border-main/25', turn: 'orbit' },
  { size: 'h-[1400px] w-[1400px]', line: 'border-main/15', turn: 'orbit-slow' },
]

/* Points of light spread around a ring, so some are always in view */
const dots = [
  'left-1/2 top-0',
  'left-full top-1/2',
  'left-1/2 top-full',
  'left-0 top-1/2',
]

/** Moving balls and rings behind the pricing cards, so the frosted glass has something to blur. */
export function PricingBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(50%_45%_at_50%_60%,rgb(var(--glow)/0.2),transparent)]" />
      {rings.map((ring) => (
        <div key={ring.size} className={`absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 ${ring.size}`}>
          <div className={`h-full w-full rounded-full border ${ring.line} ${ring.turn}`}>
            {dots.map((dot) => (
              <span
                key={dot}
                className={`absolute -ml-1 -mt-1 h-2 w-2 rounded-full bg-main shadow-[0_0_14px_3px_rgb(var(--main)/0.45)] ${dot}`}
              />
            ))}
          </div>
        </div>
      ))}
      {orbs.map((ball) => (
        <div key={ball.delay} className={`${orb} ${ball.place}`} style={{ animationDelay: ball.delay }} />
      ))}
    </div>
  )
}
