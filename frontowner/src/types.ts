export type SchoolStatus = 'Free trial' | 'Active' | 'Payment due' | 'Overdue' | 'Suspended'
export type RequestStatus = 'New' | 'Checking' | 'Waiting for school' | 'Approved' | 'Declined'

export type Plan = {
  id: string
  name: string
  /** In Birr, for one billing period. */
  price: number
  students: number
  admins: number
  /** `soon` marks what is not built yet. */
  features: { text: string; soon?: boolean }[]
}

/** One line of the owner's Activity history. */
export type HistoryEntry = { id: string; at: string; text: string; reason?: string }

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
 * The first admin is the only person the owner sees. Everyone else belongs to the school.
 * The status is not saved: it is worked out from these dates and the payments.
 */
export type School = SchoolDetails &
  FirstAdmin & {
    id: string
    code: string
    registeredAt: string
    planId: string
    licenseNumber: string
    suspended: boolean
    /** Empty until the first admin logs in. */
    firstLoginOn?: string
    /** Set when the owner gives more free days. */
    trialExtendedTo?: string
    /** This license number already had its one free trial. */
    noTrial?: boolean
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

/** A payment a school started itself. These are Chapa test payments. */
export type OnlinePayment = {
  /** The same as the reference, for the table. */
  id: string
  reference: string
  school: string
  planName: string
  /** In Birr. */
  amount: number
  status: 'Pending' | 'Paid' | 'Failed' | 'Cancelled'
  createdAt: string
  paidAt?: string
  test: boolean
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
  /** The registration code on the school's card. Made by the server, and never changes. */
  code: string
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
  planId: string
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
  plans: Plan[]
  history: HistoryEntry[]
  /** License numbers that already had a free trial, kept even after a school is removed. */
  trialLicenses: string[]
}

/* What the pages receive: records with their connections already filled in. */

export type SchoolSummary = School & {
  status: SchoolStatus
  planName: string
  price: number
  /** Empty when the school has no free trial. */
  trialEndsOn?: string
  /** Empty when the school has never paid. */
  lastPayment?: Payment
  nextDueOn?: string
}

export type SchoolPageData = { school: SchoolSummary; payments: Payment[] }

/** A request with what matches it and whether its sender is blocked. */
export type RequestDetails = JoinRequest & {
  matches: { request: JoinRequest; reasons: MatchReason[] }[]
  blocked?: BlockedSender
  planName: string
  hadTrial: boolean
}

export type DashboardData = {
  totals: { schools: number; active: number; trial: number; overdue: number }
  toCheck: RequestDetails[]
  /** Payment due or overdue, oldest first. */
  toCollect: SchoolSummary[]
  trialsEnding: SchoolSummary[]
  schools: SchoolSummary[]
}
