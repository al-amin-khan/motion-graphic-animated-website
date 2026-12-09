import { createHmac } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { verifyStripeSignature } from '../lib/stripe-webhook'

const secret = 'whsec_test'
const now = 1_765_000_000

function signed(payload: string, timestamp = now) {
  const sig = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex')
  return `t=${timestamp},v1=${sig}`
}

describe('verifyStripeSignature', () => {
  it('accepts a correctly signed payload', async () => {
    await expect(
      verifyStripeSignature('{"id":"evt_1"}', signed('{"id":"evt_1"}'), secret, now),
    ).resolves.toBe(true)
  })

  it('rejects a bad signature', async () => {
    await expect(
      verifyStripeSignature('{"id":"evt_1"}', `t=${now},v1=deadbeef`, secret, now),
    ).resolves.toBe(false)
  })

  it('rejects an old timestamp', async () => {
    const old = now - 600
    await expect(
      verifyStripeSignature('{"id":"evt_1"}', signed('{"id":"evt_1"}', old), secret, now),
    ).resolves.toBe(false)
  })

  it('accepts any valid signature during secret rotation', async () => {
    const header = signed('{"id":"evt_1"}').replace('v1=', 'v1=deadbeef,v1=')
    await expect(verifyStripeSignature('{"id":"evt_1"}', header, secret, now)).resolves.toBe(true)
  })
})
