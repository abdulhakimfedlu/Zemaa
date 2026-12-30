export function SectionLabel({ children }: { children: string }) {
  return (
    <p className="inline-block rounded-full border border-main/10 bg-main/[0.06] px-6 py-2 text-lg leading-6 tracking-tight text-main/90">
      {children}
    </p>
  )
}
