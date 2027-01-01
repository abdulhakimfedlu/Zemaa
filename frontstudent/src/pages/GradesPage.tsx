import { getGrades } from '../api/studentApi'
import { ResultText } from '../components/grades/ResultText'
import { AskLine } from '../components/ui/AskLine'
import { Icon } from '../components/ui/Icon'
import { Link } from '../components/ui/Link'
import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState, Loaded } from '../components/ui/States'
import { TermSelect } from '../components/ui/TermSelect'
import { useData } from '../lib/useData'

export function GradesPage({ term }: { term: string }) {
  const result = useData(getGrades, term)
  const { data } = result

  return (
    <>
      <PageHeader title="My grades" text="Open a subject to see your marks." action={data && <TermSelect page="/grades" terms={data.terms} term={data.term} />} />
      <Loaded result={result}>
        {({ subjects, term: shown }) =>
          subjects.length === 0 ? (
            <EmptyState title="No grades yet" text="Your subjects and marks appear here." />
          ) : (
            <>
              <ul className="rise grid gap-4 sm:grid-cols-2">
                {subjects.map((subject) => (
                  <li key={subject.id}>
                    <Link
                      to={`/grades/${shown}/${subject.id}`}
                      className="group flex h-full flex-col rounded-2xl border border-line bg-panel p-5 transition-colors hover:border-line-strong hover:bg-tint sm:p-6"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block break-words text-xl font-medium tracking-tight">{subject.subject}</span>
                          <span className="block break-words text-faint">{subject.teacher}</span>
                        </span>
                        <Icon name="arrow" className="mt-1 h-5 w-5 text-faint transition group-hover:translate-x-1 group-hover:text-main" />
                      </span>
                      <span className="mt-auto flex min-h-14 items-end pt-4">
                        <ResultText result={subject.result} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <AskLine>Is something wrong? Talk to your teacher.</AskLine>
            </>
          )
        }
      </Loaded>
    </>
  )
}
