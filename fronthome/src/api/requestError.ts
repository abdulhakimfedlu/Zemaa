export class RequestError extends Error {
  /** When the visitor may try again. */
  retryAt?: number
  duplicate?: boolean
  status?: number
  constructor(message: string, more: { retryAt?: number; status?: number } = {}) {
    super(message)
    this.retryAt = more.retryAt
    this.status = more.status
    this.duplicate = more.status === 409
  }
}
