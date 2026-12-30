export type SchoolStatus = 'Active' | 'Pending' | 'Suspended'
export type RequestStatus = 'New' | 'Checking' | 'Waiting for school' | 'Approved' | 'Declined'
export type PaymentStatus = 'Paid' | 'Due soon' | 'Overdue' | 'Not paid yet'

export const schoolTypes = ['Government', 'Private', 'Community'] as const

export type SchoolDetails = {
  name: string
  type: string
  city: string
  address: string
  phone: string
  email: string
}

export type FirstAdmin = { adminName: string; adminEmail: string; adminPhone: string }

/**
 * Pending: registered, but the first admin has not accepted the invitation yet.
 * The first admin is the only person the owner sees. Everyone else belongs to the school.
 */
export type School = SchoolDetails &
  FirstAdmin & {
    id: string
    code: string
    status: SchoolStatus
    adminJoined: boolean
    registeredAt: string
  }

/** One payment the owner received from a school. Days are written as 2026-12-30. */
export type Payment = {
  id: string
  schoolId: string
  /** In Birr. */
  amount: number
  paidOn: string
  /** The day the next payment must arrive. */
  nextDueOn: string
  /** Receipt or bank transfer number. */
  reference: string
}

/** What the owner must do before a school can be approved. */
export type RequestChecks = { license: boolean; phone: boolean; person: boolean }

export type RequestMessage = { id: string; from: 'owner' | 'school'; text: string; at: string }

export type RequestNote = { id: string; text: string; at: string }

export type Dispute = { id: string; email: string; phone: string; at: string }

export type BlockedSender = { id: string; email: string; phone: string; reason: string; at: string }

export type MatchReason = 'License number' | 'Phone' | 'Name and city'

export type JoinRequest = {
  id: string
  status: RequestStatus
  sentAt: string
  name: string
  city: string
  phone: string
  email: string
  studentCount: number
  personName: string
  personPosition: string
  /** The mobile number the sender confirmed. */
  personPhone: string
  licenseNumber: string
  /** Someone from the school says they did not send this request. */
  disputes?: Dispute[]
  /** Set when the owner says this is the same school as another request. */
  combinedInto?: string
  license: { fileName: string; url: string }
  checks: RequestChecks
  /** Seen by the owner and this school only. */
  messages: RequestMessage[]
  /** Seen by the owner only. The backend must never send these to a school. */
  notes: RequestNote[]
  decidedAt?: string
  /** The school sees this. */
  declineReason?: string
  /** Set when the request is approved. Empty again if the school is removed later. */
  schoolId?: string
}

/** Made from requests and replies, so none can be forgotten. */
export type Notification = {
  id: string
  requestId: string
  text: string
  at: string
  read: boolean
}

export type Profile = { name: string; email: string }

export type Database = {
  profile: Profile
  schools: School[]
  payments: Payment[]
  requests: JoinRequest[]
  readNotificationIds: string[]
  blocked: BlockedSender[]
  /** Pairs of requests the owner said are different schools. */
  notDuplicates: string[]
}

/* What the pages receive: records with their connections already filled in. */

export type SchoolSummary = School & {
  paymentStatus: PaymentStatus
  /** Empty when the school has never paid. */
  lastPayment?: Payment
  nextDueOn?: string
}

export type SchoolPageData = { school: SchoolSummary; payments: Payment[] }

/** A request with what matches it and whether its sender is blocked. */
export type RequestDetails = JoinRequest & {
  matches: { request: JoinRequest; reasons: MatchReason[] }[]
  blocked?: BlockedSender
}

export type DashboardData = {
  totals: { schools: number; active: number; suspended: number; overdue: number }
  toCheck: RequestDetails[]
  /** Overdue first, then due soon. */
  toCollect: SchoolSummary[]
  schools: SchoolSummary[]
}
