import { constantTimeEqual } from './auth'

function fromHex(value: string): Uint8Array | null {
  if (!/^[0-9a-f]+$/i.test(value) || value.length % 2 !== 0) return null
  const bytes = new Uint8Array(value.length / 2)
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16)
  }
  return bytes
}

/** Verifies Stripe-Signature with HMAC-SHA256 and a five-minute freshness window. */
export async function verifyStripeSignature(
  payload: string,
  header: string,
  secret: string,
  now = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  const parts = header.split(',').map((part) => part.trim().split('='))
  const timestamp = parts.find(([key]) => key === 't')?.[1]
  // Stripe sends more than one v1 during secret rotation; any valid signature is enough.
  const signatures = parts
    .filter(([key]) => key === 'v1')
    .map(([, value]) => value)
    .filter((value): value is string => Boolean(value))
  if (!timestamp || signatures.length === 0) return false

  const sentAt = Number(timestamp)
  if (!Number.isFinite(sentAt) || Math.abs(now - sentAt) > 300) return false

  const expected = signatures.map(fromHex).filter((bytes): bytes is Uint8Array => bytes !== null)
  if (expected.length === 0) return false

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const actual = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${timestamp}.${payload}`)),
  )
  return expected.some((bytes) => constantTimeEqual(actual, bytes))
}
