export function SectionLabel({ children }: { children: string }) {
  return (
    <p className="inline-block rounded-full border border-white/10 bg-white/[0.06] px-6 py-2 text-lg leading-6 tracking-tight text-white/90">
      {children}
    </p>
  )
}
