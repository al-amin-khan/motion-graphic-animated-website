import { pbkdf2Sync, randomBytes } from 'node:crypto'

const password = process.argv[2]
if (!password) {
  console.error('Usage: npm run hash:password -- "<admin password>"')
  process.exit(1)
}

// Workers' Web Crypto rejects PBKDF2 above 100,000 iterations, so a higher count can
// never verify once deployed. 100,000 is the strongest value the runtime accepts.
const iterations = 100000
const salt = randomBytes(16).toString('base64')
const hash = pbkdf2Sync(password, Buffer.from(salt, 'base64'), iterations, 32, 'sha256').toString(
  'base64',
)

console.log(`pbkdf2$${iterations}$${salt}$${hash}`)
