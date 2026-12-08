#!/usr/bin/env node
/**
 * Installs the Lefthook git hooks, but only where they can be used.
 *
 * `npm ci` runs `prepare` inside build containers (Cloudflare Pages, Docker images,
 * tarballs) where there is no `.git` directory; `lefthook install` would abort the
 * whole install there. Hooks are a local developer convenience, so a missing
 * repository or a failure to install is a warning, never a build error.
 */
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'

if (!existsSync('.git')) {
  console.log('install-hooks: no .git directory, skipping (build environment)')
  process.exit(0)
}

let lefthookBin

try {
  lefthookBin = createRequire(import.meta.url).resolve('lefthook/bin/index.js')
} catch {
  console.warn('install-hooks: lefthook is not installed, skipping')
  process.exit(0)
}

// Run the package entry point with the current Node binary: no shell, so this
// behaves identically on Windows and POSIX.
const { status } = spawnSync(process.execPath, [lefthookBin, 'install'], { stdio: 'inherit' })

if (status !== 0) {
  console.warn('install-hooks: could not install hooks — run `npx lefthook install` manually')
}
