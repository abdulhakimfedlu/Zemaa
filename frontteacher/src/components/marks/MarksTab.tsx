import { getMarks } from '../../api/marksApi'
import { useData } from '../../lib/useData'
import { EmptyState, Loaded } from '../ui/States'
import { MarksOverview } from './MarksOverview'
import { PlanEditor } from './PlanEditor'
import { WorkMarks } from './WorkMarks'

/** `path` is what follows "/marks": nothing, a term, and then "plan" or a work. */
export function MarksTab({ room, path }: { room: string; path: string }) {
  const [term = '', part = ''] = path.split('/').filter(Boolean)
  const result = useData(getMarks, `${room}|${term}`)

  return (
    <Loaded result={result} label="the marks">
      {(data) => {
        if (!data.subject) return <EmptyState title="No marks here" text="You are the homeroom teacher of this class, but you do not teach it a subject." />
        if (part === 'plan') return <PlanEditor key={data.term.id} room={room} data={data} />
        const work = data.works.find((item) => item.id === part)
        if (part && !work) return <EmptyState title="This work was removed" text="Go back to Marks to see the others." />
        if (work) return <WorkMarks key={work.id} room={room} data={data} work={work} />
        return <MarksOverview key={data.term.id} room={room} data={data} />
      }}
    </Loaded>
  )
}
