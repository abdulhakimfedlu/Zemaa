import { getHistory } from '../../api/ownerApi'
import { formatDateTime } from '../../lib/format'
import { useData } from '../../lib/useData'
import { Panel } from '../ui/Panel'
import { Loaded } from '../ui/States'

/** Read only: trial extensions and plan changes. */
export function ActivityHistory() {
  const result = useData(getHistory)

  return (
    <Panel title="Activity history">
      <Loaded result={result} label="the history">
        {(entries) => (
          <ul className="divide-y divide-line">
            {entries.length === 0 && <li className="leading-6 text-soft">Nothing yet. Trial extensions and plan changes appear here.</li>}
            {entries.map((entry) => (
              <li key={entry.id} className="py-3 first:pt-0 last:pb-0">
                <p className="leading-6">{entry.text}</p>
                {entry.reason && <p className="break-words leading-6 text-soft">Reason: {entry.reason}</p>}
                <p className="text-sm text-faint">{formatDateTime(entry.at)}</p>
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </Panel>
  )
}
