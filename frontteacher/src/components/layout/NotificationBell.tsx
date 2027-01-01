import { useEffect, useRef, useState } from 'react'
import { messageOf } from '../../api/errors'
import { getNotifications, markNotificationsRead } from '../../api/teacherApi'
import { formatTime } from '../../lib/format'
import { useData } from '../../lib/useData'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'

export function NotificationBell() {
  const { data, error, loading, retry } = useData(getNotifications)
  const [open, setOpen] = useState(false)
  const [problem, setProblem] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const bell = useRef<HTMLButtonElement>(null)
  const unread = data?.filter((item) => !item.read).length ?? 0

  useEffect(() => {
    if (!open) return
    function closeOutside(event: Event) {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    function closeWithEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      bell.current?.focus()
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    document.addEventListener('keydown', closeWithEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
      document.removeEventListener('keydown', closeWithEscape)
    }
  }, [open])

  async function markAll() {
    setProblem('')
    try {
      await markNotificationsRead(data?.filter((item) => !item.read).map((item) => item.id) ?? [])
    } catch (failure) {
      setProblem(messageOf(failure))
    }
  }

  return (
    <div ref={box}>
      <button
        ref={bell}
        type="button"
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="relative grid h-11 w-11 place-items-center rounded-full border border-line-strong hover:bg-tint-strong"
      >
        <Icon name="bell" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-accent px-1.5 text-xs font-medium leading-5 text-on-accent">
            {unread}
          </span>
        )}
      </button>
      <span role="status" className="sr-only">
        {unread > 0 && `${unread} unread notifications`}
      </span>

      {open && (
        <section
          aria-label="Notifications"
          className="absolute right-4 top-full mt-2 max-h-[70dvh] w-[min(380px,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-line-strong bg-raised p-2 sm:right-8"
        >
          <div className="flex min-h-11 items-center justify-between gap-3 px-3">
            <h2 className="font-medium">Notifications</h2>
            {unread > 0 && (
              <button type="button" onClick={markAll} className="min-h-11 text-sm text-soft underline underline-offset-4 hover:text-main">
                Mark all as read
              </button>
            )}
          </div>
          {problem && (
            <p role="alert" className="px-3 pb-2 text-sm text-stopped">
              {problem}
            </p>
          )}
          {loading && <p className="px-3 pb-3 text-soft">Loading notifications...</p>}
          {error && (
            <div className="px-3 pb-3">
              <p className="mb-3 text-soft">Could not load notifications.</p>
              <Button onClick={retry}>Try again</Button>
            </div>
          )}
          {data?.length === 0 && (
            <p className="px-3 pb-3 leading-6 text-soft">Nothing yet. News from your school appears here.</p>
          )}
          <ul>
            {data?.map((item) => (
              <li key={item.id} className="flex gap-3 px-3 py-2.5">
                  <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${item.read ? '' : 'bg-accent'}`} />
                  <span className="min-w-0">
                    <span className={`block break-words leading-6 ${item.read ? 'text-soft' : 'font-medium'}`}>
                      {item.to ? (
                        <Link to={item.to} onClick={() => setOpen(false)} className="underline decoration-line-strong underline-offset-4 hover:decoration-accent">
                          {item.text}
                        </Link>
                      ) : (
                        item.text
                      )}
                      {!item.read && <span className="sr-only"> (unread)</span>}
                    </span>
                    <span className="text-sm text-faint">{formatTime(item.at)}</span>
                  </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
