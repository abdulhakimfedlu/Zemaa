import { box, mainButton } from '../components/form/styles'
import { PageShell } from '../components/layout/PageShell'
import { emails } from '../data/emails'
import { links } from '../data/register'

/** PREVIEW ONLY: what each email will look like. */
export function EmailPreviewsPage() {
  return (
    <PageShell title="Email previews">
      <h1 className="text-[clamp(2rem,6vw,3rem)] font-medium tracking-[-0.03em]">Email previews</h1>
      <p className="mt-4 text-lg leading-7 text-main/70">These are examples. No email is sent yet.</p>
      <ul className="mt-8 space-y-5">
        {emails.map((email) => (
          <li key={email.id} className={box}>
            <p className="text-sm text-main/60">Subject: {email.subject}</p>
            <h2 className="mt-4 text-2xl font-medium tracking-[-0.02em]">Sample Hill School</h2>
            <p className="mt-2 leading-7">{email.text('Sample Hill School')}</p>
            <a href={`${links.status}?number=ZL-SAMPLE1`} className={`${mainButton} mt-5`}>
              Open my request
            </a>
          </li>
        ))}
      </ul>
    </PageShell>
  )
}
