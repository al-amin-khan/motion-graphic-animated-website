# Portfolio engineering upgrade — design

_Date: 2026-12-08_

## Intent and why

HAPI is a portfolio exhibit, linked from `https://alaminkhan.me`. The site itself is
already strong, so the goal is **not** more visual work. It is to make the repository
read like the work of someone a team would hire: correctness you can verify, a product
that behaves honestly, and performance you can measure.

The audience is a recruiter, a prospective freelance client, and a quiet evaluator
who opens the repo. They should be able to answer "can this person work on our team?"
from the code and the commit history alone.

## Goals

- Add real automated tests and enable strict TypeScript.
- Make every interactive element behave honestly, or label it clearly as a demo.
- Demonstrate performance discipline with a reproducible budget and artifact.
- Leave a public decision record so the trade-offs are visible.
- Keep three clean, conventional commits — one per slice — that read like a changelog.

## Non-goals

- No visual redesign, no new sections, no changes to the brand fiction or copy voice.
- No backend, real payments, email service, or analytics beacon.
- No wholesale folder restructure.
- No changes to `public/_headers` CSP unless a slice genuinely needs one (none should).

## Anti-goals

- A single "feat: everything" commit. The project's own `CONTRIBUTING.md` says the
  history should read like a changelog; a mega-commit defeats the point.
- Adding `any`, `@ts-ignore`, or lint disables to get green.
- Shipping a half-built cart drawer. An honestly-labelled demo is better than a broken
  feature.

## Constraints

- Tailwind v4 tokens in `@theme`; arbitrary values keep bracket syntax.
- Site copy belongs in `src/data/site.ts` (`CONTRIBUTING.md` rule).
- Pinned/scrubbed motion stays inside `gsap.matchMedia` with a reduced-motion path.
- `.ai-memory/` and `AGENTS.md` are excluded via `.git/info/exclude` and must never be
  committed. Never add them to `.gitignore`.
- Working tree has the owner's uncommitted edits to `README.md`, `package.json` and
  `LICENSE`. Preserve them exactly; edit around them, never overwrite or revert.
- Checks that must be green after each slice: `npm run typecheck`, `npm run lint`,
  `npm test`, `npm run build`, `npm run format:check`.

## Approaches considered

1. **One batch, one commit** — rejected. Hard to attribute regressions (especially
   from slice C's ScrollTrigger changes) and contradicts the readable-history goal.
2. **Three sequential slices, each independently green** — **chosen**. Correctness
   first gives a safety net before the cart and lazy-loading changes. The history
   becomes part of the portfolio.
3. **A and B only** — rejected by the owner, who wants all three.

## Slice A — Engineering proof

_Estimate: half a day. No visual change._

1. **Strict TypeScript.** Add `"strict": true` to `tsconfig.app.json`. `npx tsc -p
tsconfig.app.json --strict --noEmit` already reports zero errors. Also evaluate
   `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`: enable them only if the
   resulting fixes are mechanical; otherwise leave them off and record why in an ADR.
2. **Test runner.** Add Vitest, `@testing-library/react` and jsdom. Keep production
   config untouched: create `vitest.config.ts` that merges `vite.config.ts` and adds
   `test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'] }`. Scripts:
   `test` (`vitest run`) and `test:watch` (`vitest`).
3. **Testable seams.** Extract pure logic out of components so it can be tested
   without a browser. **This slice is behaviour-neutral**: the current
   `{ variantKey, cartCount }` shape and its semantics are preserved unchanged.
   - `src/lib/cart-storage.ts` — `readCart(storage)` / `writeCart(...)`, with the
     current defensive parsing and variant validation moved into it.
   - `src/lib/cart.ts` — cart types and a pure reducer over the _current_ count model
     plus derived selectors. This is also the model slice B uses.
   - `ShopProvider` becomes a thin wrapper around these modules.
4. **Tests to write.** `getVariant` fallback; storage with missing/corrupt/
   out-of-range data; reducer transitions and qty bounds; qty stepper clamping in
   `Buy`; `Nav` mobile menu open/close, `aria-expanded` and Escape. Do **not** unit-test
   GSAP timelines — jsdom has no layout; say so in the README instead.
5. **Wire the gates.** Add `npm test` to the Lefthook pre-commit hook and as a CI step
   after lint/typecheck (before build). Update the CI job name to include tests.
6. **Public ADRs.** Create `docs/decisions/` with short context/decision/consequences
   notes for: SVG bottle over photography; `matchMedia`-gated pinned scroll; Lenis on
   the GSAP ticker; strict CSP; shop-context split for Fast Refresh. Rewrite the
   private memory entries for a public reader — no account IDs or internal paths.
7. **Fix drift.** Import `PRICE` in `Hero.tsx` and `Nav.tsx` instead of literal `$42`;
   make the JSON-LD weight in `index.html` agree with the Anatomy spec table (use
   `340 g`).
8. **Copy convention.** Move marketing prose currently inline in components into
   `src/data/site.ts` — section headings/eyebrows, `PERKS` (Buy), `SPECS` (Anatomy),
   and the footer pitch. Functional strings such as `aria-label`s and button state
   text may stay co-located. Add a short note to `CONTRIBUTING.md` stating that boundary.
9. **README.** Add "Testing" and "What is simulated" sections, update the structure
   tree (`lib/cart*`, `src/test/`, `docs/decisions/`) and mention the test step in CI.

## Slice B — Product honesty

_Estimate: one to two days. Visible change; do not rush._

1. **Cart model.** `CartLine = { key: VariantKey; qty: number }`, `CartState =
CartLine[]`. Versioned storage is
   `{ version: 1, variantKey: VariantKey, lines: CartLine[] }` — `variantKey` is
   retained in the same record so variant persistence across reloads (currently a
   verified behaviour) is not lost. Migration from the old `{ variantKey, cartCount }`
   shape maps the count into a single line and carries `variantKey` across. The model
   change, migration tests and storage-format change all land in this slice, not A.
   Reuse the pure reducer seam from slice A.
2. **Cart drawer.** New `src/components/shop/CartDrawer.tsx`, opened by the nav bag
   icon (instead of scrolling to `#buy`). Shows variant swatch/name, qty stepper,
   remove, subtotal and line count. Focus trap, Escape to close, scroll lock via the
   existing `setScrollLocked`. Extract the focus-trap logic currently inline in `Nav`
   into a small shared hook so both dialogs use one implementation. Buttons for
   checkout are labelled as demo and take no payment.
3. **Tests.** Reducer/storage tests are already in place from A; add drawer behaviour
   tests (open/close, remove, subtotal, focus return) in this slice.
4. **Newsletter honesty.** The footer form currently says "check your inbox" while
   storing nothing. Change the success state to say plainly that this is a demo and no
   email was sent, and add a small visible "Demo form" marker. Document it in
   README → "What is simulated".
5. **Footer links.** "Shipping & returns" and "Lifetime warranty" currently all jump
   to `#faq`. Give FAQ entries stable ids, add an optional controlled `openIndex` /
   `onOpenChange` to `Accordion`, and make those two links open the matching item and
   scroll to it. Keep the existing uncontrolled default for every other use.
6. **README.** Mark `localStorage` cart, demo checkout and demo newsletter explicitly;
   state that no payment or email integration exists.

## Slice C — Performance proof

_Estimate: half a day plus a deploy. Highest-risk slice; last._

1. **Vendor splitting.** Add `build.rollupOptions.output.manualChunks` in
   `vite.config.ts` separating `gsap`, `motion` and React/vendor code from app code.
   Keep chunk names stable so the budget script is meaningful.
2. **Lazy sections.** Lazy-load below-fold sections with `React.lazy` + `Suspense`,
   starting with `DayInLife`, `Reviews` and `Faq`. Each fallback reserves a stable
   `min-height` so page height does not jump. On each lazy section's mount, call
   `ScrollTrigger.refresh()`; keep the existing `document.fonts.ready` refresh. Verify
   the pinned Anatomy and Day sequences at 1024 and 1440 px — if a pin shifts, reduce
   the lazy set rather than adding more refresh hacks.
3. **Avoid** `content-visibility: auto` on pinned sections: it changes layout measurement
   and is likely to break ScrollTrigger.
4. **Bundle budget.** `scripts/check-bundle-budget.mjs` sums gzipped `dist/assets/*.js`
   using `node:zlib` and fails above a ceiling (start at **200 kB gzip**, adjust once
   measured). Add `npm run budget` and a CI step after build.
5. **Lighthouse artifact.** Capture a throttled mobile run against `npm run preview`
   and save `docs/lighthouse-mobile.json`, plus a short summary in the README. If
   Chrome cannot launch in this environment, record the exact command and the blocker
   for the owner rather than inventing numbers.
6. **README.** Replace the current unverifiable performance paragraph with the budget
   command, the Lighthouse artifact link and the measured numbers.

## Verification after each slice

Run typecheck, lint, format check, tests and build. For slice B, also exercise the
cart in a browser at 390 / 768 / 1024 / 1440 px and confirm focus order and reduced
motion. For slice C, confirm the pins release cleanly and that the budget script fails
when the threshold is deliberately lowered. Each slice ends as one conventional commit
(`test:`, `feat:`, `perf:` respectively), preserving the owner's uncommitted files.

## Decisions made here (builder should not reopen)

- Vitest + Testing Library + jsdom; no Playwright in this pass.
- Pure logic extracted to `src/lib/`; GSAP timelines are out of test scope.
- Slice A is behaviour-neutral; the cart format change and its migration tests belong
  to slice B, so the `test:` commit changes no product behaviour.
- Cart uses a versioned array of lines, not a single count, but keeps `variantKey` in
  the same stored record so variant persistence survives.
- Demo interactions are labelled, not silently faked.
- Three commits in A → B → C order.

## Left to the builder

- Exact dependency versions compatible with Vite 8 / TypeScript 7.
- Whether the two extra strict flags are worth enabling after measuring the fallout.
- Exact budget threshold after the first measured build.
- Which lazy sections remain after pin verification.
- Exact mechanism for FAQ deep-links (hash vs. controlled state at the `Faq` level).
