/** Light that runs along the glass edge from one top corner to the other and back. */
export function EdgeLight() {
  return (
    <>
      <span className="edge-ring">
        <span className="edge-glow" />
      </span>
      <span className="edge-dot">
        <span className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_10px_2px_#fff,0_0_36px_10px_rgb(255_255_255/0.35)]" />
      </span>
    </>
  )
}
