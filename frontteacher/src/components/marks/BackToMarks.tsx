import { Icon } from '../ui/Icon'
import { Link } from '../ui/Link'

export function BackToMarks({ room, term }: { room: string; term: string }) {
  return (
    <Link to={`/classes/${room}/marks/${term}`} className="inline-flex min-h-11 items-center gap-2 text-soft hover:text-main">
      <Icon name="back" className="h-4 w-4" />
      All marks
    </Link>
  )
}
