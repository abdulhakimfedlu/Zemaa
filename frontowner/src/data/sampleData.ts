import { licenseKey } from '../lib/duplicates'
import { addDays, dayOf } from '../lib/format'
import { addMonths } from '../lib/subscription'
import { defaultPlans, trial } from './plans'
import type { Database, JoinRequest, Payment, RequestChecks, School } from '../types'

/*
 * ALL SAMPLE DATA LIVES HERE. Every school and person is invented.
 * Only src/api/ownerApi.ts reads this file, never a page.
 */

const owner = 'Platform Owner'

/** Counted from today, so the sample always shows every payment status. */
const day = (fromToday: number) => dayOf(addDays(new Date(), fromToday))

/** The first log in that makes a trial end this many days from today. */
const trialEnding = (inDays: number) => addMonths(day(inDays), -trial.months)

const priceOf = (planId: string) => defaultPlans.find((plan) => plan.id === planId)!.price

const schools: School[] = [
  { id: 'school-1', name: 'Zenbaba Grove High School', type: 'Private', city: 'Addis Ababa', address: 'Example Street 12', phone: '+251 900 000 101', email: 'office@zenbaba.example', code: 'ZEN-7K4M', registeredAt: '2026-02-09T09:10:00', adminName: 'Abel Alemar', adminEmail: 'abel.alemar@zenbaba.example', adminPhone: '+251 900 000 201', planId: 'standard', licenseNumber: 'SC-101', suspended: false, firstLoginOn: '2026-02-09' },
  { id: 'school-2', name: 'Kokeb Hill Academy', type: 'Private', city: 'Adama', address: 'Example Road 4', phone: '+251 900 000 102', email: 'office@kokeb.example', code: 'KOK-2R9T', registeredAt: '2026-04-21T10:30:00', adminName: 'Hana Fikran', adminEmail: 'hana.fikran@kokeb.example', adminPhone: '+251 900 000 202', planId: 'plus', licenseNumber: 'SC-102', suspended: false, firstLoginOn: '2026-04-21' },
  { id: 'school-3', name: 'Wanza Valley Secondary', type: 'Government', city: 'Hawassa', address: 'Example Avenue 31', phone: '+251 900 000 103', email: 'office@wanza.example', code: 'WAN-5H8C', registeredAt: '2026-06-15T08:45:00', adminName: 'Yonas Kebedar', adminEmail: 'yonas.kebedar@wanza.example', adminPhone: '+251 900 000 203', planId: 'standard', licenseNumber: 'SC-103', suspended: false, firstLoginOn: '2026-06-15' },
  { id: 'school-4', name: 'Enset Park School', type: 'Community', city: 'Jimma', address: 'Example Lane 8', phone: '+251 900 000 104', email: 'office@ensetpark.example', code: 'ENS-9P3W', registeredAt: '2026-07-02T11:20:00', adminName: 'Marta Negar', adminEmail: 'marta.negar@ensetpark.example', adminPhone: '+251 900 000 204', planId: 'standard', licenseNumber: 'SC-104', suspended: true, firstLoginOn: '2026-07-02' },
  { id: 'school-5', name: 'Girar Field High School', type: 'Government', city: 'Adama', address: 'Example Road 57', phone: '+251 900 000 105', email: 'office@girarfield.example', code: 'GIR-4D6X', registeredAt: '2026-08-27T14:05:00', adminName: 'Samuel Tadesar', adminEmail: 'samuel.tadesar@girarfield.example', adminPhone: '+251 900 000 205', planId: 'premium', licenseNumber: 'SC-105', suspended: false, firstLoginOn: '2026-08-27' },
  { id: 'school-6', name: 'Lantern Lake Academy', type: 'Private', city: 'Bahir Dar', address: 'Example Street 90', phone: '+251 900 000 106', email: 'office@lanternlake.example', code: 'LAN-8V2J', registeredAt: '2026-09-11T09:55:00', adminName: 'Eden Worken', adminEmail: 'eden.worken@lanternlake.example', adminPhone: '+251 900 000 206', planId: 'standard', licenseNumber: 'SC-106', suspended: true, firstLoginOn: '2026-09-11' },
  // Two schools on their free trial. The first admin of the second has not logged in yet.
  { id: 'school-7', name: 'Mosob Garden School', type: 'Community', city: 'Hawassa', address: 'Example Avenue 6', phone: '+251 900 000 107', email: 'office@mosob.example', code: 'MOS-3N7F', registeredAt: `${day(-55)}T13:40:00`, adminName: 'Bethel Chalan', adminEmail: 'bethel.chalan@mosob.example', adminPhone: '+251 900 000 207', planId: 'plus', licenseNumber: 'SC-107', suspended: false, firstLoginOn: trialEnding(11) },
  { id: 'school-8', name: 'Cloud Terrace Secondary', type: 'Private', city: 'Gondar', address: 'Example Lane 22', phone: '+251 900 000 108', email: 'office@cloudterrace.example', code: 'CLO-6B5Q', registeredAt: '2026-12-22T10:15:00', adminName: 'Henok Shiferan', adminEmail: 'henok.shiferan@cloudterrace.example', adminPhone: '+251 900 000 208', planId: 'plus', licenseNumber: 'SC-108', suspended: false },
  { id: 'school-9', name: 'Acacia Steps Secondary', type: 'Private', city: 'Adama', address: 'Example Street 3', phone: '+251 900 000 109', email: 'office@acaciasteps.example', code: 'ACA-4T8N', registeredAt: `${day(-62)}T09:00:00`, adminName: 'Nardos Belachew', adminEmail: 'nardos@acaciasteps.example', adminPhone: '+251 900 000 209', planId: 'standard', licenseNumber: 'SC-109', suspended: false, firstLoginOn: trialEnding(3) },
  // The trial of this one ended yesterday.
  { id: 'school-10', name: 'River Stone School', type: 'Community', city: 'Jimma', address: 'Example Road 15', phone: '+251 900 000 110', email: 'office@riverstone.example', code: 'RIV-2H6K', registeredAt: `${day(-70)}T10:00:00`, adminName: 'Kalkidan Mersha', adminEmail: 'kalkidan@riverstone.example', adminPhone: '+251 900 000 210', planId: 'standard', licenseNumber: 'SC-110', suspended: false, firstLoginOn: trialEnding(-1) },
]

const payments: Payment[] = [
  { id: 'payment-1', schoolId: 'school-1', amount: priceOf('standard'), paidOn: day(-8), nextDueOn: day(22), reference: 'TRX-1041' },
  { id: 'payment-2', schoolId: 'school-1', amount: priceOf('standard'), paidOn: day(-39), nextDueOn: day(-8), reference: 'TRX-0987' },
  { id: 'payment-3', schoolId: 'school-1', amount: priceOf('standard'), paidOn: day(-69), nextDueOn: day(-38), reference: 'TRX-0914' },
  { id: 'payment-4', schoolId: 'school-2', amount: priceOf('plus'), paidOn: day(-32), nextDueOn: day(-2), reference: 'TRX-1002' },
  { id: 'payment-5', schoolId: 'school-2', amount: priceOf('plus'), paidOn: day(-56), nextDueOn: day(-25), reference: 'TRX-0951' },
  { id: 'payment-6', schoolId: 'school-3', amount: priceOf('standard'), paidOn: day(-42), nextDueOn: day(-12), reference: 'TRX-0979' },
  { id: 'payment-7', schoolId: 'school-4', amount: priceOf('standard'), paidOn: day(-75), nextDueOn: day(-45), reference: '' },
  { id: 'payment-8', schoolId: 'school-5', amount: priceOf('premium'), paidOn: day(-3), nextDueOn: day(27), reference: 'TRX-1055' },
  { id: 'payment-9', schoolId: 'school-6', amount: priceOf('standard'), paidOn: day(-14), nextDueOn: day(16), reference: 'TRX-1030' },
]

const license = (fileName: string) => ({ fileName, url: 'sample/license.pdf' })
const noChecks: RequestChecks = { license: false, phone: false, person: false }
const allChecks: RequestChecks = { license: true, phone: true, person: true }

const requests: JoinRequest[] = [
  { id: 'request-1', code: 'ZL-7K4M-9QXP', status: 'New', sentAt: '2026-12-29T15:20:00', name: 'Papyrus Bay School', disputes: [{ id: 'sample-dispute-1', email: 'director@papyrusbay.example', phone: '+251 911 000 199', at: '2026-12-29T19:00:00' }], city: 'Bahir Dar', phone: '+251 900 000 111', email: 'office@papyrusbay.example', studentCount: 400, planId: 'plus', licenseNumber: 'BD-4471', personPhone: '+251 911 000 111', personName: 'Tigist Orlan', personPosition: 'School director', license: license('papyrus-bay-license.pdf'), checks: noChecks, messages: [], notes: [] },
  { id: 'request-2', code: 'ZL-3TBW-HC6N', status: 'New', sentAt: '2026-12-28T09:05:00', name: 'Copper Ridge Secondary', city: 'Dire Dawa', phone: '+251 900 000 112', email: 'office@copperridge.example', studentCount: 850, planId: 'premium', licenseNumber: 'DD-2093', personPhone: '+251 911 000 112', personName: 'Ermias Valdan', personPosition: 'Vice director', license: license('copper-ridge-license.pdf'), checks: noChecks, messages: [], notes: [] },
  {
    id: 'request-3', code: 'ZL-R8FD-2VJA', status: 'Checking', sentAt: '2026-12-26T11:45:00', name: 'Teff Meadow High School', city: 'Debre Birhan', phone: '+251 900 000 113', email: 'office@teffmeadow.example', studentCount: 320, planId: 'plus', licenseNumber: 'DB-7710', personPhone: '+251 911 000 113', personName: 'Aster Quillan', personPosition: 'Head of administration', license: license('teff-meadow-license.pdf'),
    checks: { license: true, phone: false, person: false },
    messages: [
      { id: 'sample-message-1', from: 'owner', text: 'Your license shows a different street. Did the school move?', at: '2026-12-27T10:00:00' },
      { id: 'sample-message-2', from: 'school', text: 'Yes, we moved to a new building in September. The license number is the same.', at: '2026-12-28T14:30:00' },
    ],
    notes: [{ id: 'sample-note-1', text: 'Call after 14:00. The office is closed in the morning.', at: '2026-12-27T10:05:00' }],
  },
  {
    id: 'request-4', code: 'ZL-M5YE-KQ7S', status: 'Waiting for school', sentAt: '2026-12-23T16:30:00', name: 'Juniper Gate Academy', city: 'Addis Ababa', phone: '+251 900 000 114', email: 'office@junipergate.example', studentCount: 610, planId: 'plus', licenseNumber: 'AA-5538', personPhone: '+251 911 000 114', personName: 'Zelalem Norvan', personPosition: 'Registrar', license: license('juniper-gate-license.pdf'),
    checks: noChecks,
    messages: [{ id: 'sample-message-3', from: 'owner', text: 'The second page of your license is hard to read. Can you describe what it says?', at: '2026-12-24T09:40:00' }],
    notes: [],
  },
  { id: 'request-5', code: 'ZL-W9NG-4PBT', status: 'Approved', sentAt: '2026-12-20T08:50:00', name: 'Cloud Terrace Secondary', city: 'Gondar', phone: '+251 900 000 108', email: 'office@cloudterrace.example', studentCount: 540, planId: 'plus', licenseNumber: 'GD-1204', personPhone: '+251 900 000 208', personName: 'Henok Shiferan', personPosition: 'School director', license: license('cloud-terrace-license.pdf'), checks: allChecks, messages: [], notes: [], decidedAt: '2026-12-22T10:15:00', schoolId: 'school-8' },
  // These two look like requests above: the same license number, and a similar name in the same city.
  { id: 'request-7', code: 'ZL-D2HJ-XA8C', status: 'New', sentAt: '2026-12-29T17:05:00', name: 'Papyrus Bay Academy', city: 'Bahir Dar', phone: '+251 900 000 117', email: 'admin@papyrus-bay.example', studentCount: 400, planId: 'plus', licenseNumber: 'bd 4471', personPhone: '+251 911 000 117', personName: 'Yordanos Belan', personPosition: 'Administrator', license: license('papyrus-license-copy.pdf'), checks: noChecks, messages: [], notes: [] },
  { id: 'request-8', code: 'ZL-Q6SV-7MWE', status: 'New', sentAt: '2026-12-29T18:30:00', name: 'Copper Ridge High School', city: 'Dire Dawa', phone: '+251 900 000 118', email: 'office@copper-ridge-high.example', studentCount: 300, planId: 'standard', licenseNumber: 'DD-8841', personPhone: '+251 911 000 118', personName: 'Mekdes Arlon', personPosition: 'Director', license: license('copper-ridge-high-license.pdf'), checks: noChecks, messages: [], notes: [] },
  { id: 'request-6', code: 'ZL-F4PK-N3RY', status: 'Declined', sentAt: '2026-12-12T13:10:00', name: 'Paper Kite Tutoring', city: 'Mekelle', phone: '+251 900 000 116', email: 'office@paperkite.example', studentCount: 45, planId: 'standard', licenseNumber: 'MK-0067', personPhone: '+251 911 000 116', personName: 'Dagim Perran', personPosition: 'Owner', license: license('paper-kite-license.pdf'), checks: { license: true, phone: false, person: false }, messages: [], notes: [], decidedAt: '2026-12-14T09:30:00', declineReason: 'The platform is for full high schools, not tutoring centres.' },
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
  plans: defaultPlans,
  history: [],
  // DD-2093 belonged to a school that was removed earlier, so it gets no second trial.
  trialLicenses: [...schools.map((school) => school.licenseNumber), 'DD-2093'].map(licenseKey),
}
