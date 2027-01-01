import type { Todo } from '../../types'
import { ButtonLink } from '../ui/Button'
import { Icon, type IconName } from '../ui/Icon'
import { Link } from '../ui/Link'
import { Panel } from '../ui/Panel'
import { StatusLabel } from '../ui/StatusLabel'

const icons: Record<string, IconName> = { requests: 'bell', class: 'classes', parent: 'students', teacher: 'teachers', bill: 'payments' }

/** `mainButton` is off while the setup checklist has the page's main button. */
export function ActionList({ todos, mainButton, className }: { todos: Todo[]; mainButton: boolean; className?: string }) {
  const first = todos[0]

  return (
    <Panel
      title={`Needs action (${todos.length})`}
      className={className}
      action={
        mainButton &&
        first && (
          <ButtonLink to={first.to} look="main">
            {first.action}
          </ButtonLink>
        )
      }
    >
      {todos.length === 0 && <p className="leading-6 text-soft">Nothing needs you now. Join requests and missing details appear here.</p>}
      <ul className="-mx-3 space-y-1">
        {todos.map((todo) => (
          <li key={todo.id}>
            <Link to={todo.to} className="group flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-tint">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-tint text-soft transition-colors group-hover:border-line-strong group-hover:text-main">
                <Icon name={icons[todo.id] ?? 'bell'} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{todo.title}</span>
                <span className="block text-sm text-faint">{todo.detail}</span>
              </span>
              {/* The title already says these wait. Only a late payment needs its own label. */}
              {todo.status !== 'Waiting' && <StatusLabel status={todo.status} />}
              <Icon name="arrow" className="h-5 w-5 text-faint transition group-hover:translate-x-1 group-hover:text-main" />
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
