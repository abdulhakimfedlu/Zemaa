import { addDays, dayOf } from '../lib/format'
import type { Database, JoinRequest, Payment, RequestChecks, School } from '../types'

/*
 * ALL SAMPLE DATA LIVES HERE. Every school and person is invented.
 * Only src/api/ownerApi.ts reads this file, never a page.
 */

const owner = 'Platform Owner'

const schools: School[] = [
  { id: 'school-1', name: 'Zenbaba Grove High School', type: 'Private', city: 'Addis Ababa', address: 'Example Street 12', phone: '+251 900 000 101', email: 'office@zenbaba.example', code: 'ZEN-7K4M', status: 'Active', registeredAt: '2026-02-09T09:10:00', adminName: 'Abel Alemar', adminEmail: 'abel.alemar@zenbaba.example', adminPhone: '+251 900 000 201', adminJoined: true },
  { id: 'school-2', name: 'Kokeb Hill Academy', type: 'Private', city: 'Adama', address: 'Example Road 4', phone: '+251 900 000 102', email: 'office@kokeb.example', code: 'KOK-2R9T', status: 'Active', registeredAt: '2026-04-21T10:30:00', adminName: 'Hana Fikran', adminEmail: 'hana.fikran@kokeb.example', adminPhone: '+251 900 000 202', adminJoined: true },
  { id: 'school-3', name: 'Wanza Valley Secondary', type: 'Government', city: 'Hawassa', address: 'Example Avenue 31', phone: '+251 900 000 103', email: 'office@wanza.example', code: 'WAN-5H8C', status: 'Active', registeredAt: '2026-06-15T08:45:00', adminName: 'Yonas Kebedar', adminEmail: 'yonas.kebedar@wanza.example', adminPhone: '+251 900 000 203', adminJoined: true },
  { id: 'school-4', name: 'Enset Park School', type: 'Community', city: 'Jimma', address: 'Example Lane 8', phone: '+251 900 000 104', email: 'office@ensetpark.example', code: 'ENS-9P3W', status: 'Suspended', registeredAt: '2026-07-02T11:20:00', adminName: 'Marta Negar', adminEmail: 'marta.negar@ensetpark.example', adminPhone: '+251 900 000 204', adminJoined: true },
  { id: 'school-5', name: 'Girar Field High School', type: 'Government', city: 'Adama', address: 'Example Road 57', phone: '+251 900 000 105', email: 'office@girarfield.example', code: 'GIR-4D6X', status: 'Active', registeredAt: '2026-08-27T14:05:00', adminName: 'Samuel Tadesar', adminEmail: 'samuel.tadesar@girarfield.example', adminPhone: '+251 900 000 205', adminJoined: true },
  { id: 'school-6', name: 'Lantern Lake Academy', type: 'Private', city: 'Bahir Dar', address: 'Example Street 90', phone: '+251 900 000 106', email: 'office@lanternlake.example', code: 'LAN-8V2J', status: 'Suspended', registeredAt: '2026-09-11T09:55:00', adminName: 'Eden Worken', adminEmail: 'eden.worken@lanternlake.example', adminPhone: '+251 900 000 206', adminJoined: true },
  // The first admin of these two has not joined yet.
  { id: 'school-7', name: 'Mosob Garden School', type: 'Community', city: 'Hawassa', address: 'Example Avenue 6', phone: '+251 900 000 107', email: 'office@mosob.example', code: 'MOS-3N7F', status: 'Pending', registeredAt: '2026-12-16T13:40:00', adminName: 'Bethel Chalan', adminEmail: 'bethel.chalan@mosob.example', adminPhone: '+251 900 000 207', adminJoined: false },
  { id: 'school-8', name: 'Cloud Terrace Secondary', type: 'Private', city: 'Gondar', address: 'Example Lane 22', phone: '+251 900 000 108', email: 'office@cloudterrace.example', code: 'CLO-6B5Q', status: 'Pending', registeredAt: '2026-12-22T10:15:00', adminName: 'Henok Shiferan', adminEmail: 'henok.shiferan@cloudterrace.example', adminPhone: '+251 900 000 208', adminJoined: false },
]

/** Counted from today, so the sample always shows every payment status. */
const day = (fromToday: number) => dayOf(addDays(new Date(), fromToday))

const payments: Payment[] = [
  { id: 'payment-1', schoolId: 'school-1', amount: 2500, paidOn: day(-8), nextDueOn: day(22), reference: 'TRX-1041' },
  { id: 'payment-2', schoolId: 'school-1', amount: 2500, paidOn: day(-39), nextDueOn: day(-8), reference: 'TRX-0987' },
  { id: 'payment-3', schoolId: 'school-1', amount: 2500, paidOn: day(-69), nextDueOn: day(-38), reference: 'TRX-0914' },
  { id: 'payment-4', schoolId: 'school-2', amount: 6000, paidOn: day(-25), nextDueOn: day(5), reference: 'TRX-1002' },
  { id: 'payment-5', schoolId: 'school-2', amount: 6000, paidOn: day(-56), nextDueOn: day(-25), reference: 'TRX-0951' },
  { id: 'payment-6', schoolId: 'school-3', amount: 2500, paidOn: day(-42), nextDueOn: day(-12), reference: 'TRX-0979' },
  { id: 'payment-7', schoolId: 'school-4', amount: 2500, paidOn: day(-75), nextDueOn: day(-45), reference: '' },
  { id: 'payment-8', schoolId: 'school-5', amount: 6000, paidOn: day(-3), nextDueOn: day(27), reference: 'TRX-1055' },
  { id: 'payment-9', schoolId: 'school-6', amount: 2500, paidOn: day(-14), nextDueOn: day(16), reference: 'TRX-1030' },
]

const license = (fileName: string) => ({ fileName, url: 'sample/license.pdf' })
const noChecks: RequestChecks = { license: false, phone: false, person: false }
const allChecks: RequestChecks = { license: true, phone: true, person: true }

const requests: JoinRequest[] = [
  { id: 'request-1', status: 'New', sentAt: '2026-12-29T15:20:00', name: 'Papyrus Bay School', disputes: [{ id: 'sample-dispute-1', email: 'director@papyrusbay.example', phone: '+251 911 000 199', at: '2026-12-29T19:00:00' }], city: 'Bahir Dar', phone: '+251 900 000 111', email: 'office@papyrusbay.example', studentCount: 400, licenseNumber: 'BD-4471', personPhone: '+251 911 000 111', personName: 'Tigist Orlan', personPosition: 'School director', license: license('papyrus-bay-license.pdf'), checks: noChecks, messages: [], notes: [] },
  { id: 'request-2', status: 'New', sentAt: '2026-12-28T09:05:00', name: 'Copper Ridge Secondary', city: 'Dire Dawa', phone: '+251 900 000 112', email: 'office@copperridge.example', studentCount: 850, licenseNumber: 'DD-2093', personPhone: '+251 911 000 112', personName: 'Ermias Valdan', personPosition: 'Vice director', license: license('copper-ridge-license.pdf'), checks: noChecks, messages: [], notes: [] },
  {
    id: 'request-3', status: 'Checking', sentAt: '2026-12-26T11:45:00', name: 'Teff Meadow High School', city: 'Debre Birhan', phone: '+251 900 000 113', email: 'office@teffmeadow.example', studentCount: 320, licenseNumber: 'DB-7710', personPhone: '+251 911 000 113', personName: 'Aster Quillan', personPosition: 'Head of administration', license: license('teff-meadow-license.pdf'),
    checks: { license: true, phone: false, person: false },
    messages: [
      { id: 'sample-message-1', from: 'owner', text: 'Your license shows a different street. Did the school move?', at: '2026-12-27T10:00:00' },
      { id: 'sample-message-2', from: 'school', text: 'Yes, we moved to a new building in September. The license number is the same.', at: '2026-12-28T14:30:00' },
    ],
    notes: [{ id: 'sample-note-1', text: 'Call after 14:00. The office is closed in the morning.', at: '2026-12-27T10:05:00' }],
  },
  {
    id: 'request-4', status: 'Waiting for school', sentAt: '2026-12-23T16:30:00', name: 'Juniper Gate Academy', city: 'Addis Ababa', phone: '+251 900 000 114', email: 'office@junipergate.example', studentCount: 610, licenseNumber: 'AA-5538', personPhone: '+251 911 000 114', personName: 'Zelalem Norvan', personPosition: 'Registrar', license: license('juniper-gate-license.pdf'),
    checks: noChecks,
    messages: [{ id: 'sample-message-3', from: 'owner', text: 'The second page of your license is hard to read. Can you describe what it says?', at: '2026-12-24T09:40:00' }],
    notes: [],
  },
  { id: 'request-5', status: 'Approved', sentAt: '2026-12-20T08:50:00', name: 'Cloud Terrace Secondary', city: 'Gondar', phone: '+251 900 000 108', email: 'office@cloudterrace.example', studentCount: 540, licenseNumber: 'GD-1204', personPhone: '+251 900 000 208', personName: 'Henok Shiferan', personPosition: 'School director', license: license('cloud-terrace-license.pdf'), checks: allChecks, messages: [], notes: [], decidedAt: '2026-12-22T10:15:00', schoolId: 'school-8' },
  // These two look like requests above: the same license number, and a similar name in the same city.
  { id: 'request-7', status: 'New', sentAt: '2026-12-29T17:05:00', name: 'Papyrus Bay Academy', city: 'Bahir Dar', phone: '+251 900 000 117', email: 'admin@papyrus-bay.example', studentCount: 400, licenseNumber: 'bd 4471', personPhone: '+251 911 000 117', personName: 'Yordanos Belan', personPosition: 'Administrator', license: license('papyrus-license-copy.pdf'), checks: noChecks, messages: [], notes: [] },
  { id: 'request-8', status: 'New', sentAt: '2026-12-29T18:30:00', name: 'Copper Ridge High School', city: 'Dire Dawa', phone: '+251 900 000 118', email: 'office@copper-ridge-high.example', studentCount: 300, licenseNumber: 'DD-8841', personPhone: '+251 911 000 118', personName: 'Mekdes Arlon', personPosition: 'Director', license: license('copper-ridge-high-license.pdf'), checks: noChecks, messages: [], notes: [] },
  { id: 'request-6', status: 'Declined', sentAt: '2026-12-12T13:10:00', name: 'Paper Kite Tutoring', city: 'Mekelle', phone: '+251 900 000 116', email: 'office@paperkite.example', studentCount: 45, licenseNumber: 'MK-0067', personPhone: '+251 911 000 116', personName: 'Dagim Perran', personPosition: 'Owner', license: license('paper-kite-license.pdf'), checks: { license: true, phone: false, person: false }, messages: [], notes: [], decidedAt: '2026-12-14T09:30:00', declineReason: 'The platform is for full high schools, not tutoring centres.' },
]

/** Notifications the owner has already opened. The rest count as unread. */
const readNotificationIds = ['request-3', 'request-4', 'request-5', 'request-6']

export const sampleData: Database = {
  profile: { name: owner, email: 'owner@zemalearn.example' },
  schools,
  payments,
  requests,
  readNotificationIds,
  blocked: [],
  notDuplicates: [],
}
