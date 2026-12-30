/** An error with a message that is safe to show. `field` places it next to a form field. */
export class ApiError extends Error {
  field?: string
  notFound: boolean

  constructor(message: string, options: { field?: string; notFound?: boolean } = {}) {
    super(message)
    this.field = options.field
    this.notFound = options.notFound ?? false
  }
}

export const messageOf = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
