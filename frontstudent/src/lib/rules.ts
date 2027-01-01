export type Rule = (value: string, values: Record<string, string>) => string | undefined

export const required = (message: string): Rule => (value) => (value.trim() ? undefined : message)

/** The server checks the same length. */
export const newPassword: Rule = (value) => (value.length >= 8 ? undefined : 'Use at least 8 letters or numbers.')

export const samePassword: Rule = (value, values) => (value === values.newPassword ? undefined : 'The two passwords are not the same.')
