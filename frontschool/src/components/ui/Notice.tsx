import type { ReactNode } from 'react'

type Tone = 'plain' | 'pending' | 'stopped'

const tones: Record<Tone, string> = {
  plain: 'border-line-strong bg-tint',
  pending: 'border-pending/40 bg-pending/10',
  stopped: 'border-stopped/40 bg-stopped/10',
}

export function Notice({ tone = 'plain', role, children }: { tone?: Tone; role?: 'alert' | 'status'; children: ReactNode }) {
  return (
    <div role={role} className={`rounded-xl border px-4 py-3 leading-6 ${tones[tone]}`}>
      {children}
    </div>
  )
}
