/** Star positions as [left %, top px]. */
const stars = [
  [13, 101], [19.5, 154], [29, 174], [2, 346], [7.3, 409], [8.2, 515],
  [14.7, 566], [24.5, 269], [28, 419], [35.5, 418], [40.3, 575], [43.5, 621],
  [50.8, 622], [57.5, 566], [66, 402], [74.3, 421], [82, 577], [84, 91],
  [91.2, 249], [95.5, 350], [70, 520], [88, 455], [53, 318], [62, 120],
]

export function HeroBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="bg-hero-grid absolute inset-0" />
      <div className="absolute inset-x-0 top-0 h-[260px] bg-[radial-gradient(45%_100%_at_50%_0%,rgb(255_255_255/0.13),transparent)]" />
      {stars.map(([left, top]) => (
        <span
          key={`${left}-${top}`}
          className="absolute h-[3px] w-[3px] rounded-full bg-white/35"
          style={{ left: `${left}%`, top }}
        />
      ))}
    </div>
  )
}
