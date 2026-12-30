/* The same buttons as the home page. */
export const mainButton =
  'inline-flex min-h-12 items-center justify-center rounded-full bg-main px-7 text-center font-medium tracking-tight text-contrast transition-colors hover:bg-main/85 disabled:cursor-not-allowed disabled:opacity-50'
export const plainButton =
  'inline-flex min-h-12 items-center justify-center rounded-full border border-main/20 px-7 text-center font-medium tracking-tight transition-colors hover:bg-main/10 disabled:cursor-not-allowed disabled:opacity-50'
export const textLink = 'font-medium underline underline-offset-4 decoration-main/40 hover:decoration-main'
export const box = 'box rounded-3xl border border-main/10 bg-[color:var(--post)] p-5 sm:p-8'
export const input = (error?: string) =>
  `min-h-12 w-full rounded-xl border bg-main/[0.05] px-4 py-2.5 text-base ${error ? 'border-error' : 'border-main/20'}`
