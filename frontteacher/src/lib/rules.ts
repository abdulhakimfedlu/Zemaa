export type Rule = (value: string, values: Record<string, string>) => string | undefined

export const required = (message: string): Rule => (value) => (value.trim() ? undefined : message)

export const phone: Rule = (value) => {
  if (!value.trim()) return 'Enter your phone number.'
  return value.replace(/\D/g, '').length >= 9 ? undefined : 'Enter the full number, such as 0911 000 000.'
}

/** BACKEND: check the same length. */
export const newPassword: Rule = (value) => (value.length >= 8 ? undefined : 'Use at least 8 characters.')
