import { useEffect, useRef, type ReactNode } from 'react'
import { hasNavigated } from '../../lib/router'
import { Icon } from './Icon'
import { Link } from './Link'

type PageHeaderProps = {
  title: string
  text?: ReactNode
  back?: { to: string; label: string }
  children?: ReactNode
}

/** Title of a page, with its actions on the right. Also names the browser tab. */
export function PageHeader({ title, text, back, children }: PageHeaderProps) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = `${title} | Zema Learn Owner`
    if (hasNavigated()) heading.current?.focus({ preventScroll: true })
  }, [title])

  return (
    <header className="mb-7">
      {back && (
        <Link to={back.to} className="mb-3 inline-flex min-h-11 items-center gap-2 text-soft hover:text-main">
          <Icon name="back" className="h-4 w-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 ref={heading} tabIndex={-1} className="break-words text-3xl font-medium tracking-[-0.03em]">
            {title}
          </h1>
          {text && <div className="mt-2 max-w-[640px] leading-6 text-soft">{text}</div>}
        </div>
        {children && <div className="flex flex-wrap gap-3">{children}</div>}
      </div>
    </header>
  )
}
