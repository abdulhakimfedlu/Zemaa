import { hero } from '../../data/home'
import { useMainAction } from '../../lib/myRequest'

export function HeroContent() {
  const action = useMainAction()

  return (
    <div className="relative z-10 mx-auto font-display flex max-w-[1000px] flex-col items-center px-5 pt-10 text-center sm:pt-14">
      <p className="rounded-full border border-main/10 bg-main/[0.06] px-5 py-1.5 text-[15px] tracking-tight">
        <span className="bg-gradient-to-r from-main to-main/55 bg-clip-text text-transparent">
          {hero.badge}
        </span>
      </p>

      <h1 className="mt-5 text-[clamp(2.1rem,8.6vw,4.625rem)] font-medium leading-[1.1] tracking-[-0.03em]">
        {hero.titleLines.map((line) => (
          <span key={line} className="block sm:whitespace-nowrap">
            {line}
          </span>
        ))}
      </h1>

      <p className="mt-6 max-w-[660px] text-base leading-[30px] tracking-[-0.01em] text-main/75 sm:text-lg sm:leading-[30px]">
        {hero.description}
      </p>

      <a
        href={action.href}
        className="mt-9 flex h-[58px] min-w-[204px] px-8 items-center justify-center rounded-full border-2 border-main/60 bg-[radial-gradient(60%_70%_at_50%_100%,rgb(var(--glow)/0.35),rgb(var(--panel)/0.9))] text-lg font-semibold tracking-tight shadow-[0_0_24px_rgb(var(--main)/0.12)] transition-shadow hover:shadow-[0_0_36px_rgb(var(--main)/0.35)]"
      >
        {action.label}
      </a>
      <p className="mt-4 text-[15px] tracking-tight text-main/75">{hero.offer}</p>
    </div>
  )
}
