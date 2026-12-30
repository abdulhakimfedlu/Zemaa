/** PREVIEW ONLY: delete when real emails and messages are sent. */
export function PreviewCode({ code }: { code: string }) {
  return (
    <p className="rounded-xl border border-dashed border-main/40 px-4 py-3 text-sm leading-6">
      Preview only: nothing is really sent. Your code is <strong className="text-base tracking-widest">{code}</strong>
    </p>
  )
}
