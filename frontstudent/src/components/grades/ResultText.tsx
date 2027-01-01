import type { Result } from '../../types'

/** "49 of 60 so far" or "Final: 81 of 100". Never shows an open result as the final one. */
export function ResultText({ result, large = false }: { result: Result; large?: boolean }) {
  if (result.outOf === 0) return <span className="text-soft">No marks yet</span>

  return (
    <span className="text-soft">
      {result.final && 'Final: '}
      <span className={`font-medium tracking-tight text-main ${large ? 'text-5xl' : 'text-3xl'}`}>{result.total}</span> of {result.outOf}
      {!result.final && ' so far'}
    </span>
  )
}
