export type Rule = (value: string, values: Record<string, string>) => string | undefined

export const required = (message: string): Rule => (value) => (value.trim() ? undefined : message)

export const email: Rule = (value) => {
  if (!value.trim()) return 'Enter an email address.'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : 'Enter a full email address, such as name@school.com.'
}
