import { formatDate } from '../../lib/format'
import type { Announcement } from '../../types'
import { TextLink } from '../ui/Link'
import { Panel } from '../ui/Panel'

export function LatestAnnouncements({ announcements, className }: { announcements: Announcement[]; className?: string }) {
  return (
    <Panel title="Latest announcements" action={<TextLink to="/announcements">See all</TextLink>} className={className}>
      {announcements.length === 0 && <p className="leading-6 text-soft">No announcements yet. Send the first one from the Announcements page.</p>}
      <ol>
        {announcements.map((item) => (
          // A line joins each dot to the next one.
          <li key={item.id} className="relative pb-6 pl-6 before:absolute before:bottom-0 before:left-[4px] before:top-3 before:w-px before:bg-line-strong last:pb-0 last:before:hidden">
            <span aria-hidden="true" className="absolute left-0 top-2 h-[9px] w-[9px] rounded-full border border-main bg-panel" />
            <p className="font-medium leading-6">{item.title}</p>
            <p className="text-sm text-faint">
              {formatDate(item.sentAt)}, to {item.audience.toLowerCase()}
            </p>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
