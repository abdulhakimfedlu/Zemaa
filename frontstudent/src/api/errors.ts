export type ErrorCode = 'log-in' | 'paused' | 'new-password' | 'not-found' | 'offline'

/** An error with a message that is safe to show. `field` places it next to a form field. */
export class ApiError extends Error {
  field?: string
  code?: ErrorCode

  constructor(message: string, options: { field?: string; code?: ErrorCode } = {}) {
    super(message)
    this.field = options.field
    this.code = options.code
  }
}

export const messageOf = (error: unknown) => (error instanceof ApiError ? error.message : 'Something went wrong. Please try again.')
