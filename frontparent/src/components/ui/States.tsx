import type { ReactNode } from 'react'
import type { DataResult } from '../../lib/useData'
import { Button, ButtonLink } from './Button'
import { Notice } from './Notice'

export function LoadingState() {
  return (
    <div role="status" className="space-y-3 rounded-2xl border border-line bg-panel p-6">
      <p className="text-soft">Loading...</p>
      {['w-full', 'w-5/6', 'w-2/3'].map((width) => (
        <div key={width} className={`h-4 rounded-full bg-tint-strong motion-safe:animate-pulse ${width}`} />
      ))}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-stopped/40 bg-panel p-6">
      <h2 className="text-xl font-medium">This page did not open</h2>
      <p className="mb-5 mt-1 leading-7 text-soft">{message}</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="rise rounded-2xl border border-line bg-panel px-6 py-12 text-center">
      <h2 className="text-xl font-medium">{title}</h2>
      <p className="mx-auto mt-1 max-w-[440px] leading-7 text-soft">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** The same words for someone else's child and for one that does not exist. */
export function NotYours() {
  return <EmptyState title="You cannot open this page" text="It is not about a child of yours. If this is wrong, ask the school." action={<ButtonLink to="/">Go to Home</ButtonLink>} />
}

/** Shows the loading or error state until the data has arrived. Without internet, the last data stays. */
export function Loaded<T>({ result, children }: { result: DataResult<T>; children: (data: T) => ReactNode }) {
  if (result.loading) return <LoadingState />
  if (result.code === 'not-found') return <EmptyState title="There is nothing here" text="The address may be wrong, or it was removed." action={<ButtonLink to="/">Go to Home</ButtonLink>} />
  if (result.code === 'paused') return <EmptyState title="Account paused" text={result.error ?? ''} />
  if (result.code === 'not-yours') return <NotYours />
  if (result.data === undefined) return <ErrorState message={result.error ?? ''} onRetry={result.retry} />
  return (
    <>
      {result.old && (
        <div className="mb-5">
          <Notice tone="pending" role="status">
            No internet. What you see may be old.
          </Notice>
        </div>
      )}
      {children(result.data)}
    </>
  )
}
