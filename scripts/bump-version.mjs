#!/usr/bin/env node
/**
 * Writes the release version into package.json and package-lock.json.
 * Called by Cocogitto (`cog bump`) through the pre_bump_hooks in cog.toml.
 *
 * Doing this in Node instead of `npm version` keeps the hook working on
 * Windows, where Cocogitto invokes hooks through Git Bash and `npm` is not
 * always resolvable as an executable there.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const version = process.argv[2]

if (!version || !SEMVER.test(version)) {
  console.error(`bump-version: expected a semver argument, received "${version ?? ''}"`)
  process.exit(1)
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

async function patchJson(file, mutate) {
  const path = resolve(root, file)
  const json = JSON.parse(await readFile(path, 'utf8'))
  mutate(json)
  await writeFile(path, `${JSON.stringify(json, null, 2)}\n`)
}

await patchJson('package.json', (pkg) => {
  pkg.version = version
})

await patchJson('package-lock.json', (lock) => {
  lock.version = version
  if (lock.packages?.['']) lock.packages[''].version = version
})

console.log(`bump-version: package.json -> ${version}`)
