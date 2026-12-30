import { hero } from '../../data/home'

export function HeroContent() {
  return (
    <div className="relative z-10 mx-auto flex max-w-[1000px] flex-col items-center px-5 pt-20 text-center sm:pt-[120px]">
      <p className="rounded-full border border-white/10 bg-white/[0.06] px-5 py-1.5 text-[15px] tracking-tight">
        <span className="bg-gradient-to-r from-white to-white/55 bg-clip-text text-transparent">
          {hero.badge}
        </span>
      </p>

      <h1 className="mt-5 text-[clamp(2.1rem,8.6vw,4.625rem)] font-medium leading-[1.1] tracking-[-0.035em]">
        {hero.titleLines.map((line) => (
          <span key={line} className="block sm:whitespace-nowrap">
            {line}
          </span>
        ))}
      </h1>

      <p className="mt-6 max-w-[660px] text-base leading-[30px] tracking-[-0.01em] text-white/75 sm:text-lg sm:leading-[30px]">
        {hero.description}
      </p>

      <a
        href={hero.cta.href}
        className="mt-9 flex h-[58px] w-[204px] items-center justify-center rounded-full border-2 border-white/60 bg-[radial-gradient(60%_70%_at_50%_100%,rgb(255_255_255/0.35),rgb(12_12_12/0.9))] text-lg font-semibold tracking-tight shadow-[0_0_24px_rgb(255_255_255/0.12)] transition-shadow hover:shadow-[0_0_36px_rgb(255_255_255/0.35)]"
      >
        {hero.cta.label}
      </a>
    </div>
  )
}
