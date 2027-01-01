import type { IconName } from '../ui/Icon'
import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'

export type NewItem = { id: string; top: string; title: string; detail?: string }

/** One group of new things. The whole row can be tapped. */
export function NewList({ title, icon, to, items, step }: { title: string; icon: IconName; to: string; items: NewItem[]; step: number }) {
  if (items.length === 0) return null

  return (
    <section className={`rise rise-${step} overflow-hidden rounded-2xl border border-line bg-panel`}>
      <h2 className="flex items-center gap-3 px-5 pb-2 pt-5 text-lg font-medium tracking-tight">
        <Icon name={icon} />
        {title}
        {items.length > 1 && <span className="rounded-full bg-accent px-2.5 text-sm leading-6 text-on-accent">{items.length}</span>}
      </h2>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.id}>
            <Link to={to} className="group flex min-h-[72px] items-center gap-3 px-5 py-3.5 -outline-offset-2 transition-colors hover:bg-tint">
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-faint">{item.top}</span>
                <span className="block break-words text-lg leading-7">{item.title}</span>
                {item.detail && <span className="block break-words text-soft">{item.detail}</span>}
              </span>
              <Icon name="arrow" className="h-5 w-5 text-faint transition group-hover:translate-x-1 group-hover:text-main" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
