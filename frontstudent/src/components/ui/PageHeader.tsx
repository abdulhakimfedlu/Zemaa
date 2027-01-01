import { useEffect, useRef, type ReactNode } from 'react'
import { hasNavigated } from '../../lib/router'

/** Title of a page. Also names the browser tab. */
export function PageHeader({ title, tab = title, text }: { title: string; tab?: string; text?: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = `${tab} | Zema Learn`
    if (hasNavigated()) heading.current?.focus({ preventScroll: true })
  }, [tab])

  return (
    <header className="mb-6">
      <h1 ref={heading} tabIndex={-1} className="break-words text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
        {title}
      </h1>
      {text && <p className="mt-2 leading-7 text-soft">{text}</p>}
    </header>
  )
}
