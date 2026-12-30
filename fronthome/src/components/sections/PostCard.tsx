import type { Post } from '../../data/sections'
import { Icon, type IconName } from '../ui/Icon'

type PostCardProps = { post: Post; featured?: boolean; className?: string; onOpen: () => void }

const people: IconName[] = ['students', 'teachers', 'admin']

/** Three people joined to one record: the idea behind the lead article. */
function ConnectedVisual() {
  return (
    <span
      aria-hidden="true"
      className="relative flex h-52 items-center justify-center overflow-hidden border-b border-main/10 bg-[radial-gradient(60%_90%_at_50%_100%,rgb(var(--glow)/0.3),transparent)] sm:h-64"
    >
      <span className="absolute h-px w-[70%] bg-gradient-to-r from-transparent via-main/60 to-transparent" />
      <span className="relative flex items-center gap-8 sm:gap-14">
        {people.map((icon, index) => (
          <span
            key={icon}
            className={`grid place-items-center rounded-full border ${
              index === 1
                ? 'h-24 w-24 border-main bg-main text-contrast'
                : 'h-16 w-16 border-main/30 bg-chip'
            }`}
          >
            <Icon name={icon} className={index === 1 ? 'h-10 w-10' : 'h-7 w-7'} />
          </span>
        ))}
      </span>
    </span>
  )
}

export function PostCard({ post, featured = false, className = '', onOpen }: PostCardProps) {
  return (
    <li className={className}>
      <button
        type="button"
        onClick={onOpen}
        className="box group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-main/10 bg-[color:var(--post)] text-left transition-colors hover:border-main/40 hover:bg-[color:var(--post-hover)]"
      >
        {featured && <ConnectedVisual />}
        <span className="flex flex-1 flex-col p-6 sm:p-8">
          <span className="text-main/60">{post.topic}</span>
          <span
            className={`mt-3 font-medium leading-tight tracking-[-0.025em] ${
              featured ? 'text-3xl sm:text-4xl' : 'text-2xl'
            }`}
          >
            {post.title}
          </span>
          <span className="mb-7 mt-3 leading-6 text-main/70">{post.text}</span>
          <span className="mt-auto flex items-center gap-2 font-medium">
            Read article
            <Icon name="chevron" className="h-4 w-4 -rotate-90 transition-transform group-hover:translate-x-1" />
          </span>
        </span>
      </button>
    </li>
  )
}
