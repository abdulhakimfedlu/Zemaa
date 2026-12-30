import type { ReactNode } from 'react'
import type { DataResult } from '../../lib/useData'
import { Button } from './Button'

export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" className="space-y-3 rounded-2xl border border-line bg-panel p-6">
      <p className="text-soft">Loading {label}...</p>
      {['w-full', 'w-5/6', 'w-2/3'].map((width) => (
        <div key={width} className={`h-4 rounded-full bg-tint-strong motion-safe:animate-pulse ${width}`} />
      ))}
    </div>
  )
}

export function ErrorState({ label, message, onRetry }: { label: string; message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-stopped/40 bg-panel p-6">
      <h2 className="text-lg font-medium">Could not load {label}</h2>
      <p className="mb-5 mt-1 text-soft">{message}</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}

export type EmptyText = { title: string; text: string; action?: ReactNode }

export function EmptyState({ title, text, action }: EmptyText) {
  return (
    <div className="rounded-2xl border border-line bg-panel px-6 py-12 text-center">
      <h2 className="text-lg font-medium">{title}</h2>
      <p className="mx-auto mt-1 max-w-[440px] leading-6 text-soft">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

type LoadedProps<T> = { result: DataResult<T>; label: string; children: (data: T) => ReactNode }

/** Shows the loading or error state until the data has arrived. */
export function Loaded<T>({ result, label, children }: LoadedProps<T>) {
  if (result.loading) return <LoadingState label={label} />
  if (result.data === undefined) {
    return <ErrorState label={label} message={result.error ?? ''} onRetry={result.retry} />
  }
  return children(result.data)
}
