export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let difference = 0
  for (let index = 0; index < a.length; index += 1) {
    difference |= a[index]! ^ b[index]!
  }
  return difference === 0
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const decoded = atob(value)
    const bytes = new Uint8Array(new ArrayBuffer(decoded.length))
    for (let index = 0; index < decoded.length; index += 1) {
      bytes[index] = decoded.charCodeAt(index)
    }
    return bytes
  } catch {
    return null
  }
}

type ParsedPasswordHash = { iterations: number; salt: string; hash: Uint8Array<ArrayBuffer> }

const MIN_ITERATIONS = 10000
/**
 * Workers' Web Crypto refuses PBKDF2 above 100,000 iterations ("iteration counts above
 * 100000 are not supported"), and the rejection is swallowed by `verifyPassword`. Treating
 * an over-limit hash as unconfigured surfaces it as a 503 instead of a misleading 401.
 */
const MAX_ITERATIONS = 100000

function parsePasswordHash(stored: string): ParsedPasswordHash | null {
  const [scheme, iterations, salt, hash] = stored.split('$')
  if (scheme !== 'pbkdf2' || !iterations || !salt || !hash) return null
  const parsedIterations = Number(iterations)
  if (
    !Number.isInteger(parsedIterations) ||
    parsedIterations < MIN_ITERATIONS ||
    parsedIterations > MAX_ITERATIONS
  )
    return null
  const saltBytes = fromBase64(salt)
  const hashBytes = fromBase64(hash)
  if (!saltBytes || saltBytes.length === 0 || !hashBytes || hashBytes.length !== 32) return null
  return { iterations: parsedIterations, salt, hash: hashBytes }
}

/** True when ADMIN_PASSWORD_HASH has the expected `pbkdf2$iterations$salt$hash` shape. */
export function isPasswordHashConfigured(stored: string | undefined): boolean {
  return Boolean(stored && parsePasswordHash(stored))
}

export async function hashPassword(
  password: string,
  salt: string,
  iterations: number,
): Promise<Uint8Array> {
  const saltBytes = fromBase64(salt)
  if (!saltBytes) throw new Error('Invalid password salt')
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
    key,
    256,
  )
  return new Uint8Array(bits)
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parsed = parsePasswordHash(stored)
  if (!parsed) return false
  try {
    const derived = await hashPassword(password, parsed.salt, parsed.iterations)
    return constantTimeEqual(derived, parsed.hash)
  } catch {
    return false
  }
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export function sessionCookie(token: string, secure: boolean): string {
  return `hapi_admin=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=86400${
    secure ? '; Secure' : ''
  }`
}

export function sessionTokenFromCookie(header: string | null): string | null {
  if (!header) return null
  for (const part of header.split(';')) {
    const [name, value] = part.trim().split('=')
    if (name === 'hapi_admin' && value) return value
  }
  return null
}
