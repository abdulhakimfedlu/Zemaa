/*
 * Demo only. Do not publish. Replace with the real backend.
 *
 * There is no real log in: anyone on this computer can read every request and change its status.
 * It listens on this computer only, and it never receives or saves license files, only their names.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import express from 'express'
import { BillingError, createBilling } from './billing.js'

export function createApp({ file, chapa, options }) {
/* ---------- One JSON file ---------- */

const load = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { requests: [] })
const db = load()

function save() {
  // Written beside it first, so a stop in the middle cannot damage the data.
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(db, null, 2))
  fs.renameSync(`${file}.tmp`, file)
}

/* ---------- Codes ---------- */

// No 0, O, 1, I or L, which look alike.
const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

/** Random, never counted up, and never used twice. */
function newCode() {
  for (;;) {
    const part = () => Array.from({ length: 4 }, () => alphabet[crypto.randomInt(alphabet.length)]).join('')
    const code = `ZL-${part()}-${part()}`
    if (!db.requests.some((request) => request.code === code)) return code
  }
}

/** Accepts small letters, spaces and a missing dash. */
function readCode(typed) {
  const plain = String(typed ?? '').toUpperCase().replace(/[\s\p{Dash}]/gu, '')
  return plain.length === 10 && plain.startsWith('ZL') ? `ZL-${plain.slice(2, 6)}-${plain.slice(6)}` : ''
}

/* ---------- Wrong codes ---------- */

const maxWrong = 5
const waitMs = 10 * 60 * 1000
const wrong = new Map() // one entry per network address

/** Finds a request by its code, or answers why not. Five wrong codes mean a 10 minute wait. */
function findByCode(req, res) {
  const now = Date.now()
  let entry = wrong.get(req.ip)
  if (entry && now - entry.since >= waitMs && !(entry.lockedUntil > now)) entry = undefined
  if (entry?.lockedUntil > now) {
    res.status(429).json({ error: 'Too many wrong tries. Wait 10 minutes and try again.', retryAt: entry.lockedUntil })
    return null
  }

  const code = readCode(req.body?.code)
  const found = code && db.requests.find((request) => request.code === code)
  if (found) return found

  entry = entry && !entry.lockedUntil ? entry : { count: 0, since: now }
  entry.count += 1
  if (entry.count >= maxWrong) entry.lockedUntil = now + waitMs
  wrong.set(req.ip, entry)
  if (entry.lockedUntil) res.status(429).json({ error: 'Too many wrong tries. Wait 10 minutes and try again.', retryAt: entry.lockedUntil })
  else res.status(404).json({ error: 'We could not find this code. Check it and try again.' })
  return null
}

/** Everything a holder of the card may see. Built field by field, so nothing else can slip in. */
function publicStatus(request) {
  const answer = { schoolName: request.schoolName, sentAt: request.sentAt, status: request.status }
  if (request.status === 'Question for you') answer.question = request.messages.findLast((message) => message.from === 'owner')?.text ?? ''
  if (request.status === 'Declined') answer.declineReason = request.declineReason
  return answer
}

/* ---------- The app ---------- */

const statuses = ['Received', 'Checking', 'Question for you', 'Approved', 'Declined']
const fields = ['schoolName', 'schoolType', 'city', 'area', 'schoolPhone', 'website', 'students', 'teachers', 'licenseNumber', 'licenseFile', 'fullName', 'position', 'email', 'mobile', 'plan']
const text = (value, max = 200) => String(value ?? '').trim().slice(0, max)
const licenseKey = (value) => value.toLowerCase().replace(/[\s\p{Dash}]/gu, '')
const phoneKey = (value) => value.replace(/\D/g, '').slice(-9)
const addMessage = (request, from, body) => request.messages.push({ id: crypto.randomUUID(), from, text: body, at: new Date().toISOString() })

const app = express()

/* Only pages opened from this computer may talk to it, so no website can read the requests. */
const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
app.use((req, res, next) => {
  const origin = req.get('origin')
  if (!['localhost', '127.0.0.1'].includes(req.hostname) || (origin && !local.test(origin))) return res.status(403).end()
  if (origin) res.set({ 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST', Vary: 'Origin' })
  if (req.method === 'OPTIONS') return res.status(204).end()
  next()
})
app.use(express.json({ limit: '50kb' }))

/* Save a request and create its code. */
app.post('/requests', (req, res) => {
  const body = req.body ?? {}
  const submissionId = text(body.submissionId, 80)
  // The same form sent twice gets the same code.
  const sent = submissionId && db.requests.find((request) => request.submissionId === submissionId)
  if (sent) return res.json({ code: sent.code, sentAt: sent.sentAt })

  const answers = Object.fromEntries(fields.map((name) => [name, text(body[name])]))
  answers.levels = Array.isArray(body.levels) ? body.levels.slice(0, 10).map((level) => text(level, 40)) : []
  if (!submissionId || !answers.schoolName || !answers.licenseNumber || !answers.mobile || !answers.email) {
    return res.status(400).json({ error: 'Some answers are missing.' })
  }
  const same = db.requests.some(
    (request) => request.status !== 'Declined' && (licenseKey(request.licenseNumber) === licenseKey(answers.licenseNumber) || phoneKey(request.mobile) === phoneKey(answers.mobile)),
  )
  if (same) return res.status(409).json({ error: 'This school may already have a request. Check its status or contact us.' })

  const request = { ...answers, code: newCode(), submissionId, status: 'Received', sentAt: new Date().toISOString(), declineReason: '', messages: [], disputes: [] }
  db.requests.push(request)
  save()
  res.status(201).json({ code: request.code, sentAt: request.sentAt })
})

/* "I am from this school and did not send it." The first request is not changed. */
app.post('/disputes', (req, res) => {
  const [licence, mobile, email] = [text(req.body?.licenseNumber), text(req.body?.mobile), text(req.body?.email)]
  const found = db.requests.find((request) => licenseKey(request.licenseNumber) === licenseKey(licence) || phoneKey(request.mobile) === phoneKey(mobile))
  if (found && email && found.disputes.length < 5) {
    found.disputes.push({ id: crypto.randomUUID(), email, phone: mobile, at: new Date().toISOString() })
    save()
  }
  res.json({})
})

/* Find a status by code. A POST, so the code is not written into address logs. */
app.post('/status', (req, res) => {
  const request = findByCode(req, res)
  if (request) res.json(publicStatus(request))
})

app.post('/status/reply', (req, res) => {
  const request = findByCode(req, res)
  if (!request) return
  const reply = text(req.body?.reply, 1000)
  if (!reply) return res.status(400).json({ error: 'Write your reply first.' })
  if (request.status !== 'Question for you') return res.status(409).json({ error: 'There is no question to answer now.' })
  addMessage(request, 'school', reply)
  request.status = 'Checking'
  save()
  res.json(publicStatus(request))
})

/* ---------- For the owner. Demo only: there is no log in. ---------- */

app.get('/owner/requests', (_req, res) => res.json(db.requests.map(({ submissionId: _, ...request }) => request)))

const owned = (req, res) => {
  const request = db.requests.find((item) => item.code === req.params.code)
  if (!request) res.status(404).json({ error: 'This request is not on the server.' })
  return request
}

app.post('/owner/requests/:code/status', (req, res) => {
  const request = owned(req, res)
  if (!request) return
  const { status } = req.body ?? {}
  if (!statuses.includes(status)) return res.status(400).json({ error: 'Unknown status.' })
  request.status = status
  request.declineReason = status === 'Declined' ? text(req.body.declineReason, 1000) : ''
  save()
  res.json({})
})

app.post('/owner/requests/:code/questions', (req, res) => {
  const request = owned(req, res)
  if (!request) return
  const question = text(req.body?.text, 1000)
  if (!question) return res.status(400).json({ error: 'Write your question first.' })
  addMessage(request, 'owner', question)
  request.status = 'Question for you'
  save()
  res.json({})
})

/* ---------- What the school pays Zema Learn. Demo only: there is no log in. ---------- */

const billing = createBilling({ db, save, chapa, ...options })

app.get('/school-billing/:school', (req, res) => res.json(billing.view(req.params.school)))
app.post('/school-billing/:school/open', async (req, res) => res.json(await billing.open(req.params.school)))
// Only the school and the plan are read. An amount sent by the browser is ignored.
app.post('/school-billing/:school/pay', async (req, res) => res.json(await billing.pay(req.params.school, String(req.body?.plan))))
app.post('/school-billing/:school/check', async (req, res) => res.json(await billing.checkAgain(req.params.school, String(req.body?.reference))))
app.get('/owner/payments', (_req, res) => res.json(billing.all()))

app.use((error, _req, res, next) => {
  if (!(error instanceof BillingError)) return next(error)
  res.status(error.status).json({ error: error.message })
})

return app
}
