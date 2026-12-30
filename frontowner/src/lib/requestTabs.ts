import type { RequestStatus } from '../types'

/** Tab order on the Join requests page. The slug is the last part of the tab's address. */
export const requestTabs: { status: RequestStatus; slug: string }[] = [
  { status: 'New', slug: '' },
  { status: 'Checking', slug: 'checking' },
  { status: 'Waiting for school', slug: 'waiting' },
  { status: 'Approved', slug: 'approved' },
  { status: 'Declined', slug: 'declined' },
]

export function requestListPath(status: RequestStatus) {
  const slug = requestTabs.find((tab) => tab.status === status)?.slug
  return slug ? `/requests/${slug}` : '/requests'
}
