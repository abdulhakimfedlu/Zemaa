import { useEffect, type ReactNode } from 'react'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

/** Menu, content and footer for the pages other than the home page. */
export function PageShell({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    document.title = `${title} | Zema Learn`
  }, [title])

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <Navbar />
      <main className="mx-auto w-full max-w-[760px] flex-1 px-5 py-12 sm:px-8 sm:py-16">{children}</main>
      <Footer />
    </div>
  )
}
