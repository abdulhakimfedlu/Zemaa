import { useEffect, type ReactNode } from 'react'
import { Logo } from '../ui/Logo'
import { ThemeToggle } from '../ui/ThemeToggle'

/** A page without the menu, such as the log in. */
export function PlainFrame({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  useEffect(() => {
    document.title = `${title} | Zema Learn`
  }, [title])

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-4 py-10">
      <div className="flex items-center justify-between gap-3">
        <Logo />
        <ThemeToggle />
      </div>
      <div className="rise mt-8 rounded-2xl border border-line bg-panel p-6 sm:p-8">
        <h1 className="text-3xl font-medium tracking-[-0.03em]">{title}</h1>
        {text && <p className="mt-2 leading-7 text-soft">{text}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  )
}
