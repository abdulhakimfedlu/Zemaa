/*
 * The only file that talks to Chapa (API v2, TEST MODE). The key stays here:
 * it is never logged, saved, or sent to a browser.
 * Guides: https://docs.chapa.global/docs/v2
 */
const base = 'https://api.chapa.global/v2'

/** Chapa counts in cents. This is the only place birr become cents. */
export const toCents = (birr) => Math.round(birr * 100)

export const isTestKey = (key) => typeof key === 'string' && key.startsWith('CHAPA_TEST_')

export class ChapaError extends Error {
  /** `rejected` means Chapa refused, so no payment was made. Otherwise we do not know. */
  constructor(message, rejected = false) {
    super(message)
    this.rejected = rejected
  }
}

export function createChapa({ key, fetch = globalThis.fetch }) {
  const ready = isTestKey(key)

  async function call(path, options = {}) {
    if (!ready) throw new ChapaError('No Chapa test key', true)
    let response
    try {
      response = await fetch(`${base}${path}`, {
        ...options,
        headers: { Authorization: `Bearer ${key}`, ...options.headers },
        signal: AbortSignal.timeout(15000),
      })
    } catch {
      throw new ChapaError('Chapa cannot be reached')
    }
    const body = await response.json().catch(() => null)
    return { status: response.status, ok: response.ok && body?.status === 'success', body }
  }

  /** Written to this computer's terminal, to see why Chapa refused. */
  function report(what, { status, body }) {
    console.warn(`Chapa ${what}: HTTP ${status} ${body?.error?.code ?? ''} ${body?.message ?? ''}`.replace(/CHAPA_\S+/g, '[key]'))
  }

  return {
    ready,

    /** Starts a hosted checkout. The same idempotency key is sent again when retrying. */
    async create({ idempotencyKey, amount, reference, customer, title, description }) {
      const answer = await call('/payments/hosted', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify({ amount: toCents(amount), currency: 'ETB', merchant_reference: reference, customer, customization: { title, description } }),
      })
      const url = answer.body?.data?.checkout_url
      if (answer.ok && typeof url === 'string' && url.startsWith('https://')) return { checkoutUrl: url, expiresAt: answer.body.data.expires_at }
      report('could not start the payment', answer)
      // 409: the reference is already known to Chapa, so a payment may exist.
      throw new ChapaError('Chapa did not start the payment', [400, 401, 403, 422].includes(answer.status))
    },

    /** The payment as Chapa knows it, or null when Chapa does not have it. */
    async verify(reference) {
      const answer = await call(`/payments/${encodeURIComponent(reference)}/verify`)
      if (answer.status === 404) return null
      if (answer.ok && answer.body.data) return answer.body.data
      report('could not check the payment', answer)
      throw new ChapaError('Chapa could not check the payment')
    },
  }
}
