import { mainButton } from '../components/form/styles'
import { PageShell } from '../components/layout/PageShell'

/** A plain page for things that are not ready yet. */
export function InfoPage({ title, text }: { title: string; text: string }) {
  return (
    <PageShell title={title}>
      <h1 className="text-[clamp(2rem,6vw,3rem)] font-medium tracking-[-0.03em]">{title}</h1>
      <p className="mt-4 text-lg leading-7 text-main/70">{text}</p>
      <a href="/" className={`${mainButton} mt-8`}>
        Back to home
      </a>
    </PageShell>
  )
}
