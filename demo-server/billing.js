/*
 * What a school pays Zema Learn. The server finds the price; the browser only names the plan.
 *
 * Rules kept here: one pending payment per school, Paid only after Chapa's own check matches,
 * and a success is applied once, however often it is asked about.
 */
import crypto from 'node:crypto'
import { toCents } from './chapa.js'

/* The plans as the server charges them, in birr, for one month. */
export const plans = {
  standard: { name: 'Standard', price: 10000, students: 300 },
  plus: { name: 'Plus', price: 15000, students: 800 },
  premium: { name: 'Premium', price: 20000, students: 2000 },
}

const unreachable = 'We cannot reach Chapa right now. The payment is still pending.'
const mismatch = 'Chapa’s answer does not match this payment. Do not pay again. Contact support.'
const refused = 'Chapa did not accept the payment. Nothing was taken.'
const day = 24 * 60 * 60 * 1000

const dayOf = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')

/** The same day some calendar months later. 31 January and 1 month is the last day of February. */
export function addMonths(from, months) {
  const [year, month, date] = from.split('-').map(Number)
  const lastDay = new Date(year, month - 1 + months + 1, 0).getDate()
  return dayOf(new Date(year, month - 1 + months, Math.min(date, lastDay)))
}

export class BillingError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

export function createBilling({ db, save, chapa, now = () => new Date(), pollMs = 5000, pollForMs = 180_000, students, trialDays = 23 }) {
  db.schools ??= {}
  db.payments ??= []
  // The one sample school. The real backend knows its schools and who is logged in.
  db.schools['hope-school'] ??= {
    name: 'Hope School',
    admin: { first_name: 'Meron', last_name: 'Tadele', email: 'admin@hope.example' },
    students: 40,
    planId: 'standard',
    trialEndsOn: dayOf(new Date(now().getTime() + trialDays * day)),
  }
  if (students !== undefined) db.schools['hope-school'].students = students

  function schoolOf(id) {
    if (!Object.hasOwn(db.schools, id)) throw new BillingError('This school is not on the server.', 404)
    return db.schools[id]
  }
  const paymentsOf = (id) => db.payments.filter((payment) => payment.schoolId === id)

  /* One thing at a time for each school, so two clicks or two tabs cannot race. */
  const queues = new Map()
  function inTurn(id, work) {
    const next = (queues.get(id) ?? Promise.resolve()).then(work)
    queues.set(id, next.catch(() => {}))
    return next
  }

  function markPaid(payment) {
    const school = schoolOf(payment.schoolId)
    // Added after the free trial and after time already paid for, so paying early loses nothing.
    const from = [dayOf(now()), school.trialEndsOn, school.paidUntil ?? ''].sort().at(-1)
    school.paidUntil = addMonths(from, 1)
    school.planId = payment.plan
    Object.assign(payment, { status: 'Paid', paidAt: now().toISOString(), nextPaymentOn: school.paidUntil, problem: '' })
  }

  const expired = (payment) => now().getTime() > Date.parse(payment.expiresAt)

  function close(payment, status) {
    Object.assign(payment, { status, problem: '' })
  }

  /** Asks Chapa once. Answers 'unreachable', 'missing' or 'known'. */
  async function check(payment) {
    if (payment.status === 'Paid') return 'known'
    let data
    try {
      data = await chapa.verify(payment.reference)
    } catch {
      payment.problem = unreachable
      save()
      return 'unreachable'
    }
    const pending = payment.status === 'Pending'
    if (data?.status === 'SUCCESS') {
      // The top "success" of the answer is not proof. These four must all match.
      if (data.merchant_reference === payment.reference && data.amount === toCents(payment.amount) && data.currency === 'ETB') markPaid(payment)
      else payment.problem = mismatch
    } else if (pending) {
      payment.chapaStatus = data?.status
      // As the v2 guide says, INCOMPLETE and BLOCKED are failures that may be tried again.
      if (['FAILED', 'BLOCKED', 'INCOMPLETE'].includes(data?.status)) close(payment, 'Failed')
      else if (data?.status === 'CANCELLED') close(payment, 'Cancelled')
      else if (expired(payment)) close(payment, 'Failed')
      else payment.problem = ''
    }
    save()
    return data ? 'known' : 'missing'
  }

  /* Asks every few seconds for a while, then waits for "Check again". */
  const polls = new Map()
  function poll(payment) {
    const running = polls.get(payment.reference)
    const until = now().getTime() + pollForMs
    if (running) {
      running.until = until
      return
    }
    const entry = { until }
    polls.set(payment.reference, entry)
    const wait = () => {
      entry.timer = setTimeout(async () => {
        await inTurn(payment.schoolId, () => check(payment)).catch(() => {})
        if (payment.status === 'Pending' && now().getTime() < entry.until) wait()
        else polls.delete(payment.reference)
      }, pollMs)
      entry.timer.unref?.()
    }
    wait()
  }

  /** What the browser may see of a payment. */
  const shown = (payment) => ({
    reference: payment.reference,
    plan: payment.plan,
    planName: plans[payment.plan].name,
    amount: payment.amount,
    status: payment.status,
    createdAt: payment.createdAt,
    paidAt: payment.paidAt,
    nextPaymentOn: payment.nextPaymentOn,
    checkoutUrl: payment.status === 'Pending' ? payment.checkoutUrl : undefined,
    problem: payment.problem || undefined,
    checking: payment.status === 'Pending' && (polls.get(payment.reference)?.until ?? 0) > now().getTime(),
    test: true,
  })

  function view(id) {
    const { name, students: count, planId, trialEndsOn, paidUntil } = schoolOf(id)
    return { school: { name, students: count, planId, trialEndsOn, paidUntil }, payments: paymentsOf(id).map(shown).reverse(), ready: chapa.ready }
  }

  /** Sends a payment to Chapa. Calling it again for the same payment uses the same key. */
  async function send(payment) {
    const school = schoolOf(payment.schoolId)
    try {
      const started = await chapa.create({
        idempotencyKey: payment.idempotencyKey,
        amount: payment.amount,
        reference: payment.reference,
        customer: school.admin,
        title: 'Zema Learn',
        description: `${plans[payment.plan].name} plan, one month`,
      })
      Object.assign(payment, { checkoutUrl: started.checkoutUrl, expiresAt: started.expiresAt ?? payment.expiresAt, problem: '' })
      poll(payment)
    } catch (error) {
      if (error.rejected) Object.assign(payment, { status: 'Failed', problem: refused })
      else payment.problem = unreachable
    }
    save()
    return { payment: shown(payment), open: !!payment.checkoutUrl }
  }

  /* A late success is still possible for these, so they are asked about before charging again. */
  const doubtful = (payment) =>
    payment.status === 'Failed' && (payment.chapaStatus === 'INCOMPLETE' || (!!payment.checkoutUrl && expired(payment))) && now().getTime() - Date.parse(payment.createdAt) < 7 * day

  const pay = (id, planId) =>
    inTurn(id, async () => {
      const school = schoolOf(id)
      if (!Object.hasOwn(plans, planId)) throw new BillingError('Choose a plan.')
      const plan = plans[planId]
      if (school.students > plan.students) throw new BillingError(`${plan.name} is for up to ${plan.students} students. You have ${school.students}.`)
      if (!chapa.ready) throw new BillingError('The Chapa test key is missing on the server.', 503)

      let known
      for (const payment of paymentsOf(id).filter((item) => item.status === 'Pending' || doubtful(item))) {
        const answer = await check(payment)
        // It turned out to be paid. Do not start another.
        if (payment.status === 'Paid') return { payment: shown(payment), open: false }
        if (payment.status === 'Pending') known = { payment, answer }
        else if (answer === 'unreachable') return { payment: shown(payment), open: false }
      }

      if (known) {
        const { payment, answer } = known
        if (payment.checkoutUrl || payment.problem === mismatch) {
          poll(payment)
          return { payment: shown(payment), open: false }
        }
        // It never got a checkout page. Try the same one again.
        if (payment.plan === planId) return send(payment)
        if (answer !== 'missing') return { payment: shown(payment), open: false }
        close(payment, 'Cancelled')
      }

      const payment = {
        schoolId: id,
        plan: planId,
        amount: plan.price,
        reference: `ZL${crypto.randomBytes(9).toString('hex')}`, // 20 characters
        idempotencyKey: crypto.randomUUID(),
        status: 'Pending',
        createdAt: now().toISOString(),
        expiresAt: new Date(now().getTime() + day).toISOString(),
        test: true,
      }
      db.payments.push(payment)
      // Saved before Chapa hears of it, so it is never lost.
      save()
      return send(payment)
    })

  const checkAgain = (id, reference) =>
    inTurn(id, async () => {
      const payment = paymentsOf(id).find((item) => item.reference === reference)
      if (!payment) throw new BillingError('This payment is not on the server.', 404)
      await check(payment)
      if (payment.status === 'Pending') poll(payment)
      return view(id)
    })

  /** The Payments page was opened: look at anything still pending. */
  const open = (id) =>
    inTurn(id, async () => {
      schoolOf(id)
      for (const payment of paymentsOf(id).filter((item) => item.status === 'Pending')) {
        await check(payment)
        if (payment.status === 'Pending') poll(payment)
      }
      return view(id)
    })

  const all = () => db.payments.map((payment) => ({ ...shown(payment), school: db.schools[payment.schoolId].name })).reverse()

  const stop = () => polls.forEach((entry) => clearTimeout(entry.timer))

  return { view, pay, checkAgain, open, all, stop }
}
