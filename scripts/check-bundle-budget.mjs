import { gzipSync } from 'node:zlib'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const assetsDir = join(process.cwd(), 'dist', 'assets')
const budgetKb = Number(process.env.BUDGET_KB ?? 210)

const files = readdirSync(assetsDir)
  .filter((file) => file.endsWith('.js'))
  .map((file) => ({
    file,
    gzip: gzipSync(readFileSync(join(assetsDir, file))).byteLength / 1024,
  }))
  .sort((a, b) => b.gzip - a.gzip)

const total = files.reduce((sum, entry) => sum + entry.gzip, 0)

console.log('Gzipped JavaScript in dist/assets:')
for (const entry of files) {
  console.log(`  ${entry.gzip.toFixed(1).padStart(7)} kB  ${entry.file}`)
}
console.log(`  ${total.toFixed(1).padStart(7)} kB  total (budget ${budgetKb} kB)`)

if (!Number.isFinite(budgetKb) || budgetKb <= 0) {
  console.error('BUDGET_KB must be a positive number')
  process.exit(1)
}

if (total > budgetKb) {
  console.error(`Bundle budget exceeded by ${(total - budgetKb).toFixed(1)} kB`)
  process.exit(1)
}
