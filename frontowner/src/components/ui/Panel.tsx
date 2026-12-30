import type { ReactNode } from 'react'

type PanelProps = { title?: string; action?: ReactNode; children: ReactNode }

export function Panel({ title, action, children }: PanelProps) {
  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      {title && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-medium tracking-tight">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
