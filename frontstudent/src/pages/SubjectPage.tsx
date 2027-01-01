import { useEffect } from 'react'
import { getSubject, markSubjectSeen } from '../api/studentApi'
import { ResultText } from '../components/grades/ResultText'
import { AskLine } from '../components/ui/AskLine'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { EmptyState, Loaded } from '../components/ui/States'
import { formatDate } from '../lib/format'
import { useData } from '../lib/useData'
import type { GradePart } from '../types'

/** `address` is the term and the subject, such as term-1/mathematics-9a. */
export function SubjectPage({ address }: { address: string }) {
  const result = useData(getSubject, address)
  const { data, old } = result

  // Marks that are on the screen are not new any more.
  useEffect(() => {
    if (data && !old) markSubjectSeen(address)
  }, [data, old, address])

  return (
    <>
      <PageHeader title={data?.subject ?? 'My grades'} text={data && [data.teacher, data.term.name].filter(Boolean).join(', ')} back={{ to: `/grades/${address.split('/')[0]}`, label: 'My grades' }} />
      <Loaded result={result}>
        {({ result: total, parts }) => (
          <>
            <Panel className="rise mb-4">
              <ResultText result={total} large />
              {total.outOf > 0 && !total.final && <p className="mt-2 leading-7 text-soft">This is not your final result. More marks will come.</p>}
            </Panel>
            {parts.length === 0 ? (
              <EmptyState title="No marks yet" text="Your marks appear here when your teacher publishes them." />
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {parts.map((part) => (
                  <Part key={part.id} part={part} />
                ))}
              </div>
            )}
            <AskLine>Is something wrong? Talk to your teacher.</AskLine>
          </>
        )}
      </Loaded>
    </>
  )
}

function Part({ part }: { part: GradePart }) {
  return (
    <section className="rise rise-1 overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-5 py-4 sm:px-6">
        <h2 className="min-w-0 break-words text-lg font-medium tracking-tight">{part.name}</h2>
        <p className={part.points === undefined ? 'text-soft' : 'text-lg font-medium'}>{part.points === undefined ? part.words : `${part.points} of ${part.outOf}`}</p>
      </div>
      {part.works.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {part.works.map((work) => (
            <li key={work.id} className="flex flex-wrap items-baseline justify-between gap-x-4 px-5 py-3.5 sm:px-6">
              <span className="min-w-0 break-words">{work.name}</span>
              <span className="text-soft">{work.mark}</span>
              {work.updatedAt && <span className="w-full text-sm text-faint">Updated {formatDate(work.updatedAt, true)}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
