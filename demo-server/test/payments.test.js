import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createBilling } from '../billing.js'
import { createChapa, toCents } from '../chapa.js'

/** A fake Chapa: no network and no real key. `verify` holds what it says about each payment. */
function setup({ students, key = 'CHAPA_TEST_fake' } = {}) {
  const fake = { created: [], status: 'PENDING', change: {}, down: false }
  const reply = (status, body) => ({ status, ok: status < 300, json: async () => body })
  const fetch = async (url, options = {}) => {
    if (fake.down) throw new Error('offline')
    assert.ok(url.startsWith('https://api.chapa.global/v2/payments/'))
    if (options.method === 'POST') {
      fake.created.push({ headers: options.headers, body: JSON.parse(options.body) })
      return reply(200, { status: 'success', data: { checkout_url: 'https://checkout.chapa.global/FAKE', expires_at: '2099-01-01T00:00:00Z' } })
    }
    const reference = url.split('/').at(-2)
    const sent = fake.created.find((item) => item.body.merchant_reference === reference)
    if (!sent) return reply(404, { status: 'error', error: { code: 'NOT_FOUND' } })
    return reply(200, { status: 'success', data: { merchant_reference: reference, amount: sent.body.amount, currency: 'ETB', status: fake.status, ...fake.change } })
  }
  const db = {}
  const billing = createBilling({ db, save: () => {}, chapa: createChapa({ key, fetch }), pollMs: 60_000, students, now: () => new Date('2026-12-30T10:00:00') })
  return { fake, db, billing, school: () => db.schools['hope-school'] }
}

const pay = (billing, plan = 'standard') => billing.pay('hope-school', plan)

test('birr become cents', () => {
  assert.deepEqual([10000, 15000, 20000].map(toCents), [1000000, 1500000, 2000000])
})

test('the request to Chapa has the price in cents and nothing extra', async () => {
  const { fake, billing } = setup()
  await pay(billing, 'plus')
  const { headers, body } = fake.created[0]
  assert.equal(body.amount, 1500000)
  assert.equal(body.currency, 'ETB')
  assert.ok(body.merchant_reference.length <= 20)
  assert.ok(headers['Idempotency-Key'])
  assert.equal(body.return_url, undefined)
  assert.equal(body.callback_url, undefined)
  billing.stop()
})

for (const [what, change] of [['amount', { amount: 10000 }], ['reference', { merchant_reference: 'other' }], ['currency', { currency: 'USD' }]]) {
  test(`a success with the wrong ${what} is not paid`, async () => {
    const { fake, billing, school } = setup()
    const { payment } = await pay(billing)
    fake.status = 'SUCCESS'
    fake.change = change
    const view = await billing.checkAgain('hope-school', payment.reference)
    assert.equal(view.payments[0].status, 'Pending')
    assert.equal(school().paidUntil, undefined)
    billing.stop()
  })
}

test('top status success while data.status is PENDING is not paid', async () => {
  const { billing, school } = setup()
  const { payment } = await pay(billing)
  const view = await billing.checkAgain('hope-school', payment.reference)
  assert.equal(view.payments[0].status, 'Pending')
  assert.equal(school().paidUntil, undefined)
  billing.stop()
})

test('a double click makes one payment', async () => {
  const { fake, db, billing } = setup()
  const [first, second] = await Promise.all([pay(billing), pay(billing)])
  assert.equal(first.payment.reference, second.payment.reference)
  assert.equal(db.payments.length, 1)
  assert.equal(fake.created.length, 1)
  assert.equal(second.open, false)
  billing.stop()
})

test('checking twice adds one paid period, after the trial', async () => {
  const { fake, billing, school } = setup()
  const { payment } = await pay(billing)
  fake.status = 'SUCCESS'
  await Promise.all([billing.checkAgain('hope-school', payment.reference), billing.checkAgain('hope-school', payment.reference)])
  await billing.open('hope-school')
  assert.equal(school().trialEndsOn, '2027-01-22')
  assert.equal(school().paidUntil, '2027-02-22')
  billing.stop()
})

test('a pending payment that was paid is not charged again', async () => {
  const { fake, db, billing } = setup()
  await pay(billing)
  fake.status = 'SUCCESS'
  const again = await pay(billing)
  assert.equal(again.payment.status, 'Paid')
  assert.equal(db.payments.length, 1)
  billing.stop()
})

test('failed and cancelled payments change neither plan nor dates', async () => {
  for (const [answer, status] of [['FAILED', 'Failed'], ['BLOCKED', 'Failed'], ['INCOMPLETE', 'Failed'], ['CANCELLED', 'Cancelled']]) {
    const { fake, billing, school } = setup()
    const { payment } = await pay(billing, 'premium')
    fake.status = answer
    const view = await billing.checkAgain('hope-school', payment.reference)
    assert.equal(view.payments[0].status, status)
    assert.equal(school().planId, 'standard')
    assert.equal(school().paidUntil, undefined)
    billing.stop()
  }
})

test('an INCOMPLETE payment that succeeds late is used instead of a new one', async () => {
  const { fake, db, billing } = setup()
  const { payment } = await pay(billing)
  fake.status = 'INCOMPLETE'
  await billing.checkAgain('hope-school', payment.reference)
  fake.status = 'SUCCESS'
  assert.equal((await pay(billing)).payment.status, 'Paid')
  assert.equal(db.payments.length, 1)
  billing.stop()
})

test('Chapa out of reach keeps it pending, and the retry uses the same key and reference', async () => {
  const { fake, db, billing } = setup()
  fake.down = true
  const first = await pay(billing)
  assert.equal(first.payment.status, 'Pending')
  assert.match(first.payment.problem, /cannot reach Chapa/)
  const { idempotencyKey, reference } = db.payments[0]
  fake.down = false
  await pay(billing)
  assert.equal(db.payments.length, 1)
  assert.equal(fake.created[0].headers['Idempotency-Key'], idempotencyKey)
  assert.equal(fake.created[0].body.merchant_reference, reference)
  billing.stop()
})

test('a plan too small, and a key that is not a test key, are refused', async () => {
  await assert.rejects(pay(setup({ students: 301 }).billing), /up to 300 students/)
  const live = setup({ key: 'CHAPA_LIVE_fake' })
  await assert.rejects(pay(live.billing), /test key is missing/)
  assert.equal(live.fake.created.length, 0)
})
