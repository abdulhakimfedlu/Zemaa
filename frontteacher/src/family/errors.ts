import { ApiError } from '../api/errors'

export type ErrorCode = 'log-in' | 'paused' | 'new-password' | 'not-found' | 'not-yours'

/** An error that frontstudent and frontparent react to by its code. */
export class FamilyError extends ApiError {
  code: ErrorCode
  constructor(code: ErrorCode, message: string) {
    super(message)
    this.code = code
  }
}
