import type { Post } from '../../data/sections'
import { Icon, type IconName } from '../ui/Icon'

type PostCardProps = { post: Post; featured?: boolean; className?: string; onOpen: () => void }

const people: IconName[] = ['students', 'teachers', 'admin']

/** Three people joined to one record: the idea behind the lead article. */
function ConnectedVisual() {
  return (
    <span
      aria-hidden="true"
      className="relative flex h-52 items-center justify-center overflow-hidden border-b border-white/10 bg-[radial-gradient(60%_90%_at_50%_100%,rgb(255_255_255/0.3),transparent)] sm:h-64"
    >
      <span className="absolute h-px w-[70%] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
      <span className="relative flex items-center gap-8 sm:gap-14">
        {people.map((icon, index) => (
          <span
            key={icon}
            className={`grid place-items-center rounded-full border ${
              index === 1
                ? 'h-24 w-24 border-white bg-white text-black'
                : 'h-16 w-16 border-white/30 bg-[#1a1a1a]'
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
        className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] text-left transition-colors hover:border-white/40 hover:bg-white/[0.07]"
      >
        {featured && <ConnectedVisual />}
        <span className="flex flex-1 flex-col p-6 sm:p-8">
          <span className="text-white/60">{post.topic}</span>
          <span
            className={`mt-3 font-medium leading-tight tracking-[-0.025em] ${
              featured ? 'text-3xl sm:text-4xl' : 'text-2xl'
            }`}
          >
            {post.title}
          </span>
          <span className="mb-7 mt-3 leading-6 text-white/70">{post.text}</span>
          <span className="mt-auto flex items-center gap-2 font-medium">
            Read article
            <Icon name="chevron" className="h-4 w-4 -rotate-90 transition-transform group-hover:translate-x-1" />
          </span>
        </span>
      </button>
    </li>
  )
}
