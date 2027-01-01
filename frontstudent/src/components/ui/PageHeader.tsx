import { useEffect, useRef, type ReactNode } from 'react'
import { hasNavigated } from '../../lib/router'
import { Icon } from './Icon'
import { Link } from './Link'

type PageHeaderProps = {
  title: string
  tab?: string
  text?: ReactNode
  /** The page this one was opened from. */
  back?: { to: string; label: string }
  /** On the right of the title. Under it on a phone. */
  action?: ReactNode
}

/** Title of a page. Also names the browser tab. */
export function PageHeader({ title, tab = title, text, back, action }: PageHeaderProps) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = `${tab} | Zema Learn`
    if (hasNavigated()) heading.current?.focus({ preventScroll: true })
  }, [tab])

  return (
    <header className="mb-6 lg:mb-8">
      {back && (
        <Link to={back.to} className="group -mt-2 mb-2 inline-flex min-h-12 items-center gap-2 text-soft hover:text-main">
          <Icon name="arrow" className="h-5 w-5 rotate-180 transition group-hover:-translate-x-1" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 ref={heading} tabIndex={-1} className="break-words text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
            {title}
          </h1>
          {text && <p className="mt-2 leading-7 text-soft">{text}</p>}
        </div>
        {action}
      </div>
    </header>
  )
}
