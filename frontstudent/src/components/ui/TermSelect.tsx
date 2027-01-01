import { navigate } from '../../lib/router'
import type { Term } from '../../types'
import { Icon } from './Icon'

/** The chosen term is in the address, so Back and a refresh keep it. */
export function TermSelect({ page, terms, term }: { page: string; terms: Term[]; term: string }) {
  if (terms.length < 2) return <p className="text-soft">{terms[0]?.name}</p>

  return (
    <label className="flex items-center gap-3">
      <span className="text-soft">Term</span>
      <span className="relative">
        <select value={term} onChange={(event) => navigate(`${page}/${event.target.value}`)} className="min-h-12 cursor-pointer appearance-none rounded-xl border border-line-strong bg-panel pl-4 pr-12 text-base text-main">
          {terms.map(({ id, name }) => (
            <option key={id} value={id} className="bg-raised">
              {name}
            </option>
          ))}
        </select>
        <Icon name="down" className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-faint" />
      </span>
    </label>
  )
}
