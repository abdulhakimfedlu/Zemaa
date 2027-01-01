/*
 * DEMO ONLY: DELETE WHEN THE BACKEND IS READY.
 * There is no server yet, so frontteacher must be running. It is looked for at this
 * address first, and then at the other addresses that `npm run dev` may have given it.
 */
const here = `${window.location.protocol}//${window.location.hostname}`

export const teacherUrl: string = import.meta.env.VITE_TEACHER_URL ?? `${here}:5176`

export const otherUrls = [5173, 5174, 5175, 5177, 5178, 5179, 5180].map((port) => `${here}:${port}`).filter((url) => url !== window.location.origin)

/** Shown under the log in form. */
export const sampleLogin = { username: 'hs0001', password: 'card-1234' }
