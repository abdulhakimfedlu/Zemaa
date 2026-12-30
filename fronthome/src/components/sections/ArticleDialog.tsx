import { useEffect, useRef } from 'react'
import type { Post } from '../../data/sections'
import { Icon } from '../ui/Icon'

export function ArticleDialog({ post, onClose }: { post: Post; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="article-title"
      onCancel={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="m-auto max-h-[85dvh] w-[min(680px,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-3xl border border-white/20 bg-[#111] p-0 text-white backdrop:bg-black/80"
    >
      <article className="p-6 sm:p-10">
        <div className="flex items-center justify-between gap-4">
          <p className="text-white/60">{post.topic}</p>
          <button
            type="button"
            aria-label="Close article"
            onClick={onClose}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 hover:bg-white/10"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>
        <h3 id="article-title" className="mt-4 text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-4xl">
          {post.title}
        </h3>
        <div className="mt-6 space-y-4 text-lg leading-8 text-white/80">
          {post.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </article>
    </dialog>
  )
}
