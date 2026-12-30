/*
 * One id for one filled in form. It is kept until the server answers, so a second click,
 * a lost answer or a reload sends the same id and gets the same code.
 */
const key = 'zema-submission'
let inMemory = ''

export function submissionId() {
  try {
    inMemory = localStorage.getItem(key) ?? (inMemory || crypto.randomUUID())
    localStorage.setItem(key, inMemory)
  } catch {
    inMemory ||= crypto.randomUUID()
  }
  return inMemory
}

export function forgetSubmission() {
  inMemory = ''
  localStorage.removeItem(key)
}
