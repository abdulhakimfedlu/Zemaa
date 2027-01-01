import { getHome } from '../api/teacherApi'
import { ClassCards } from '../components/classes/ClassCards'
import { ButtonLink } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { useData } from '../lib/useData'

function greeting() {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

export function HomePage() {
  const result = useData(getHome)
  const name = result.data?.name.split(' ')[0]

  return (
    <>
      <PageHeader title="Home" text={`${greeting()}${name ? `, ${name}` : ''}.`} />
      <Loaded result={result} label="your day">
        {({ todos, rooms }) => (
          <div className="space-y-8">
            <Panel title="To do today" className="rise">
              {todos.length === 0 && <p className="leading-6 text-soft">Nothing to do now.</p>}
              <ul className="divide-y divide-line">
                {todos.map((todo) => (
                  <li key={todo.id} className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-tint text-soft">
                      <Icon name={todo.kind} />
                    </span>
                    <span className="min-w-0 flex-1 basis-[180px]">
                      <span className="block font-medium">{todo.title}</span>
                      <span className="block text-sm text-faint">
                        {todo.detail}
                      </span>
                    </span>
                    <ButtonLink to={todo.to} look={todo.kind === 'attendance' ? 'main' : 'plain'}>
                      {todo.action}
                    </ButtonLink>
                  </li>
                ))}
              </ul>
            </Panel>
            <section aria-labelledby="my-classes">
              <h2 id="my-classes" className="mb-4 text-lg font-medium tracking-tight">
                My classes
              </h2>
              <ClassCards rooms={rooms} />
            </section>
          </div>
        )}
      </Loaded>
    </>
  )
}
