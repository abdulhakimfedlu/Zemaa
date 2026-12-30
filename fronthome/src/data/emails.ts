/*
 * The emails the school receives. NOTHING IS SENT YET.
 * BACKEND: send each one when the request reaches that step. The button opens
 * the "Check your status" section, where the visitor types the code from their card.
 */
export const emails = [
  { id: 'received', subject: 'We received your request', text: (school: string) => `We received the request for ${school} and will check your license.` },
  { id: 'question', subject: 'We have a question for you', text: (school: string) => `We need one answer about ${school} before we can continue.` },
  { id: 'approved', subject: 'Your school is approved', text: (school: string) => `${school} is approved, and you can set up your account with nothing to pay now.` },
  { id: 'declined', subject: 'About your request', text: (school: string) => `We could not approve ${school}, and we explain why on your request page.` },
  { id: 'paid', subject: 'Payment received', text: (school: string) => `We received the payment for ${school}, and your plan continues.` },
]
