import { pbkdf2Sync, randomBytes } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import {
  constantTimeEqual,
  hashPassword,
  isPasswordHashConfigured,
  sessionCookie,
  sessionTokenFromCookie,
  sha256Hex,
  verifyPassword,
} from '../lib/auth'

const storedHash = (password: string, salt: string, iterations: number) =>
  `pbkdf2$${iterations}$${salt}$${pbkdf2Sync(password, Buffer.from(salt, 'base64'), iterations, 32, 'sha256').toString('base64')}`

describe('auth helpers', () => {
  it('hashes and verifies a password consistently', async () => {
    const salt = randomBytes(16).toString('base64')
    const iterations = 10000
    const hash = storedHash('correct horse', salt, iterations)

    await expect(hashPassword('correct horse', salt, iterations)).resolves.toEqual(
      new Uint8Array(
        pbkdf2Sync('correct horse', Buffer.from(salt, 'base64'), iterations, 32, 'sha256'),
      ),
    )
    await expect(verifyPassword('correct horse', hash)).resolves.toBe(true)
    await expect(verifyPassword('wrong', hash)).resolves.toBe(false)
  })

  it('rejects hashes above the runtime iteration cap', () => {
    const salt = randomBytes(16).toString('base64')
    const hash = Buffer.alloc(32).toString('base64')
    expect(isPasswordHashConfigured(`pbkdf2$100000$${salt}$${hash}`)).toBe(true)
    expect(isPasswordHashConfigured(`pbkdf2$310000$${salt}$${hash}`)).toBe(false)
  })

  it('hashes values with sha256', async () => {
    expect(await sha256Hex('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('compares byte arrays in constant time', () => {
    expect(constantTimeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2]))).toBe(true)
    expect(constantTimeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 3]))).toBe(false)
  })

  it('builds a hardened session cookie', () => {
    const cookie = sessionCookie('token', true)
    expect(cookie).toContain('hapi_admin=token')
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('SameSite=Strict')
    expect(cookie).toContain('Secure')
    expect(cookie).toContain('Max-Age=86400')
    expect(sessionCookie('token', false)).not.toContain('Secure')
  })

  it('reads the session token from a cookie header', () => {
    expect(sessionTokenFromCookie('foo=1; hapi_admin=abc; bar=2')).toBe('abc')
    expect(sessionTokenFromCookie(null)).toBeNull()
  })
})
