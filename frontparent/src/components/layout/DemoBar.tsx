import { getSampleParents } from '../../api/parentApi'
import { chooseSampleParent } from '../../lib/currentParent'
import { useData } from '../../lib/useData'
import { Icon } from '../ui/Icon'

/** DEMO ONLY: stands in for the log in. Delete it together with the parts marked in lib/currentParent.ts. */
export function DemoBar({ parent }: { parent: string }) {
  const { data } = useData(getSampleParents)

  return (
    <div className="flex items-center gap-3 border-b border-line bg-tint px-4 py-1.5 text-sm sm:px-8">
      <label htmlFor="sample-parent" className="shrink-0 font-medium text-pending">
        Demo only
      </label>
      <span className="relative min-w-0 flex-1 sm:max-w-[420px]">
        <select
          id="sample-parent"
          aria-label="Demo only: choose a sample parent"
          value={data ? parent : ''}
          onChange={(event) => chooseSampleParent(event.target.value)}
          className="min-h-11 w-full cursor-pointer appearance-none truncate rounded-lg bg-transparent pl-2 pr-8 text-main"
        >
          {!data && <option value="">Loading...</option>}
          {data?.map(({ id, name, children }) => (
            <option key={id} value={id} className="bg-raised">
              {name}: {children.join(' and ') || 'no children'}
            </option>
          ))}
        </select>
        <Icon name="down" className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
      </span>
    </div>
  )
}
