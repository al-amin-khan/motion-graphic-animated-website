# 6. TypeScript strict mode, and the two flags left off

## Context

`tsconfig.app.json` already enabled individual checks such as `noUnusedLocals`,
`verbatimModuleSyntax` and `erasableSyntaxOnly`, but had no `strict` flag. The test
suite added in the portfolio upgrade needed a clear typing bar for the extracted
cart modules.

## Decision

Enable `"strict": true`. Turning it on produced zero errors, so it cost no source
changes. The two optional extras, `noUncheckedIndexedAccess` and
`exactOptionalPropertyTypes`, were tried and left off: together they produced 47
diagnostics, almost all in test code (for example `Element | null` where a typed
`HTMLElement` is required) and none of which would change how a visitor experiences
the site.

## Consequences

The product code gets the full strict baseline for free. The two extra flags remain
a deliberate follow-up rather than an unfinished job: enabling them later means
tightening the test helpers first, not weakening assertions to get green. The
measured diagnostic count is recorded here so the choice can be revisited with
evidence instead of guesswork.
