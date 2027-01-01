import type { DayStatus } from '../../types'

/** Color never stands alone: the letter or the word is always there too. */
export const statuses: Record<DayStatus, { letter: string; text: string; box: string }> = {
  Present: { letter: 'P', text: 'text-active', box: 'border-active/30 bg-active/10 text-active' },
  Late: { letter: 'L', text: 'text-pending', box: 'border-pending/50 bg-pending/15 text-pending' },
  Absent: { letter: 'A', text: 'text-stopped', box: 'border-stopped/50 bg-stopped/15 text-stopped' },
  Excused: { letter: 'E', text: 'text-main', box: 'border-line-strong bg-tint-strong text-main' },
}
