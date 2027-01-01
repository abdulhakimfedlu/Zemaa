/** For every field where something is typed or chosen. */
export const field = (wrong?: unknown) => `min-h-11 w-full rounded-xl border bg-tint px-4 py-2.5 text-base text-main ${wrong ? 'border-stopped' : 'border-line-strong'}`

/** A list of rows in one frame. */
export const rows = 'divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel'
