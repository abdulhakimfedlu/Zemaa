/*
 * DEMO ONLY. While `showLogin` is false, the app opens as the sample teacher below.
 * Set it to true to see the log in page. To open as another teacher, use Demo preview.
 */
export const showLogin: boolean = false

export const sampleTeacher = { id: 'teacher-1', phone: '0900300001' }

/** The temporary password on every sample student's login card. */
export const cardPassword = 'card-1234'

/** frontstudent has no log in page for now, so a sample student may open without a password. */
export const studentsWithoutLogin: boolean = true

/** frontparent has no log in page yet, so a sample parent may be chosen without a password. */
export const parentsWithoutLogin: boolean = true

/** How long attendance can be undone. To try it quickly, start with VITE_UNDO_SECONDS=10. */
export const undoSeconds = Number(import.meta.env.VITE_UNDO_SECONDS ?? 600)

/** SMS to this parent fails the first time, to show "Try again". */
export const failingParentId = 'parent-35'
