/*
 * SAMPLE DATA: one invented request for each status, so "Check status" can be tried.
 * A request sent with the form on this site stays "Received", because nobody can answer it yet.
 */
const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

export const sampleRequests = [
  { code: 'ZL-CHEC-2222', schoolName: 'Juniper Sample School', status: 'Checking', sentAt: daysAgo(2) },
  { code: 'ZL-QUES-2222', schoolName: 'Olive Sample School', status: 'Question for you', sentAt: daysAgo(3), question: 'Your license number and the file do not match. Which one is right?' },
  { code: 'ZL-APPR-2222', schoolName: 'Cedar Sample School', status: 'Approved', sentAt: daysAgo(6) },
  { code: 'ZL-DECN-2222', schoolName: 'Maple Sample School', status: 'Declined', sentAt: daysAgo(9), declineReason: 'The license file could not be read. Send a clear photo or a PDF.' },
] as const
