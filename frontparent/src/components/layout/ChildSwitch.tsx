import { usePopover } from '../../lib/usePopover'
import type { Child } from '../../types'
import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'

const details = (child: Child) => [child.className || 'No class', child.school].join(', ')

/** `page` is the open page, such as "grades". Changing the child keeps it, but never a page inside it. */
export function ChildSwitch({ child, all, page }: { child: Child; all: Child[]; page: string }) {
  const { open, setOpen, box, button } = usePopover()

  const text = (
    <span className="min-w-0 text-left">
      <span className="block truncate text-lg font-medium leading-6 tracking-tight">{child.name}</span>
      {/* A long school name goes to its own line, and is never cut in the middle. */}
      <span className="flex flex-wrap gap-x-1 text-sm leading-[18px] text-soft max-sm:text-[14px]">
        <span>{child.className || 'No class'},</span>
        <span className="break-words">{child.school}</span>
      </span>
    </span>
  )
  if (all.length === 1) return <div className="flex min-h-[52px] min-w-0 items-center">{text}</div>

  return (
    <div ref={box} className="relative min-w-0">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-[52px] max-w-full items-center gap-2 rounded-2xl border border-line-strong bg-panel px-3 sm:gap-3 sm:px-4 py-1.5 hover:bg-tint-strong"
      >
        <span className="sr-only">Change child. Now:</span>
        {text}
        <Icon name="down" className={`h-5 w-5 text-faint transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <nav aria-label="Choose a child" className="absolute left-0 top-full mt-2 w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-line-strong bg-raised p-2">
          <ul className="space-y-1">
            {all.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/${item.id}${page && `/${page}`}`}
                  aria-current={item.id === child.id ? 'true' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-16 items-center justify-between gap-3 rounded-xl px-4 py-2 -outline-offset-2 ${item.id === child.id ? 'bg-tint-strong' : 'hover:bg-tint'}`}
                >
                  <span className="min-w-0">
                    <span className="block break-words text-lg font-medium leading-6">{item.name}</span>
                    <span className="block break-words text-sm text-soft">{details(item)}</span>
                  </span>
                  {item.id === child.id && <Icon name="check" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}
