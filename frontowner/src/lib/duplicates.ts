import type { JoinRequest, MatchReason } from '../types'

/* BACKEND MUST CHECK: run the same matching on the server, over every request. */

export const licenseKey = (value: string) => value.toLowerCase().replace(/[\s\p{Dash}]/gu, '')
export const phoneKey = (value: string) => value.replace(/\D/g, '').slice(-9)
const plain = (value: string) => value.toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu, '')

/** The name without words most schools share. */
const nameKey = (name: string) => plain(name.toLowerCase().replace(/\b(the|school|high|secondary|primary|preparatory|academy|college|kindergarten)\b/g, ''))

/** Number of single letter changes between two words. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i]
    for (let j = 1; j <= b.length; j += 1) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}

function similarName(a: string, b: string) {
  const [x, y] = [nameKey(a), nameKey(b)]
  if (!x || !y) return false
  if (x === y) return true
  return Math.min(x.length, y.length) >= 5 && (x.includes(y) || y.includes(x) || distance(x, y) <= 2)
}

export const pairKey = (a: string, b: string) => [a, b].sort().join('|')

export function matchReasons(a: JoinRequest, b: JoinRequest): MatchReason[] {
  const reasons: MatchReason[] = []
  if (licenseKey(a.licenseNumber) === licenseKey(b.licenseNumber)) reasons.push('License number')
  const phones = [b.phone, b.personPhone].map(phoneKey)
  if ([a.phone, a.personPhone].map(phoneKey).some((phone) => phones.includes(phone))) reasons.push('Phone')
  if (similarName(a.name, b.name) && plain(a.city) === plain(b.city)) reasons.push('Name and city')
  return reasons
}
