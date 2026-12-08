# Portfolio Engineering Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the HAPI repository portfolio-grade by adding automated tests and strict typing, making demo interactions honest, and proving performance with a budget and a measured artifact — in three clean, conventional commits.

**Architecture:** Pure logic is extracted from components into `src/lib/cart.ts` and `src/lib/cart-storage.ts` so it can be unit-tested without a browser; components consume those pure functions through `ShopProvider`. Slice A is behaviour-neutral, slice B changes the cart model to versioned lines and adds the real UI, slice C splits vendor chunks and lazy-loads the furthest below-fold sections while keeping ScrollTrigger pinned sequences intact.

**Tech Stack:** React 19, TypeScript 7, Vite 8, Tailwind CSS v4, Motion 15, GSAP 3 + ScrollTrigger, Lenis, Vitest + Testing Library + jsdom.

**Spec:** `docs/superpowers/specs/2026-12-08-portfolio-engineering-upgrade-design.md`

## Global Constraints

- Node `>=20.19.0`; CI uses Node 22.
- Tailwind v4: tokens in `@theme`, arbitrary values use bracket syntax (for example `z-[120]`).
- Site copy lives in `src/data/site.ts`; only functional strings such as `aria-label`s and button state text stay co-located in components.
- British spelling in site copy ("Colours", "licence").
- Pinned and scrubbed motion stays inside `gsap.matchMedia` with a reduced-motion path; pinned containers are `min-h-[100svh]` and `justify-center`.
- `.ai-memory/` and `AGENTS.md` are excluded via `.git/info/exclude` and must never be committed; never add them to `.gitignore`.
- No `any`, `@ts-ignore`, or lint disables to get green.
- Zero suppressions; zero unused locals/parameters.
- Every task ends with these green: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run format:check`.
- **One commit per slice**, in order: `test:` (slice A, tasks 1–4), `feat:` (slice B, tasks 5–7), `perf:` (slice C, tasks 8–10). Tasks inside a slice leave their work in the tree; only that slice's final task commits.
- Working tree is clean at the start; the owner's MIT-licence edits are already committed as `c990858`.

## Review Focus

Each line is an input or condition the spec implies but no unit test otherwise covers, with the test or check that pins it.

1. Legacy `{ variantKey, cartCount }` data in `localStorage` on first load after the upgrade — must migrate to versioned lines without losing count or selected colour. Pinned by `migrates a legacy cart` in task 5.
2. Corrupt or out-of-range stored data (bad JSON, unknown variant, negative/NaN qty) — must fall back to a safe default instead of throwing. Pinned by `ignores invalid stored values` in task 2 and `drops unknown variants and clamps qty` in task 5.
3. Two dialogs owning focus (mobile nav menu and cart drawer) — Escape must close, focus must return to the trigger, and background scroll must stay locked. Pinned by `closes the menu on Escape and restores focus` in task 3 and `closes the drawer on Escape and restores focus` in task 6.
4. Reduced-motion users and the lazy-loading change — motion must stay disabled and content must remain readable. Pinned by the reduced-motion row of the manual browser matrix in task 9.
5. Pinned ScrollTrigger sections after lazy sections mount — page height changes must not shift or strand a pin. Pinned by the pin-release check at 1024 and 1440 px in task 9; if it fails, reduce the lazy set rather than adding refresh hacks.
6. Budget script that silently always passes — must be proven to fail. Pinned by `BUDGET_KB=1 npm run budget` exiting non-zero in task 8.

---

### Task 1: Test tooling and strict TypeScript

**Files:**

- Modify: `package.json` (scripts and devDependencies via npm install)
- Create: `vitest.config.ts`
- Create: `src/test/setup.ts`
- Create: `src/test/environment.test.ts`
- Modify: `tsconfig.app.json`

**Interfaces:**

- Consumes: `vite.config.ts` default export.
- Produces: `npm test` and `npm run test:watch`; setup stubs for `window.matchMedia`, `window.scrollTo` and `ResizeObserver`; strict typechecking with no source changes required.

- [ ] **Step 1: Install the test dependencies**

Run: `npm install --save-dev vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom`
Expected: dependency versions resolved and `package-lock.json` updated.

- [ ] **Step 2: Write the failing environment smoke test**

```ts
// src/test/environment.test.ts
import { expect, it } from 'vitest'

it('provides a DOM', () => {
  expect(document.body).toBeInTheDocument()
})
```

- [ ] **Step 3: Create the setup file**

`src/test/setup.ts`: import `@testing-library/jest-dom/vitest`; register `afterEach(cleanup)` from `@testing-library/react`; stub `window.matchMedia` (returns `matches: false` and a no-op `addListener`/`removeListener`/`addEventListener`/`removeEventListener`), `window.scrollTo` and `globalThis.ResizeObserver` with no-op classes. These stubs exist because jsdom implements none of them and Motion/Lenis touch them on import.

- [ ] **Step 4: Configure Vitest without touching production config**

Create `vitest.config.ts` using `mergeConfig` from `vitest/config` with the default export of `vite.config.ts`, setting `test.environment = 'jsdom'` and `test.setupFiles = ['./src/test/setup.ts']`.

- [ ] **Step 5: Add scripts and strict mode**

Add `"test": "vitest run"` and `"test:watch": "vitest"` to `package.json`. Add `"strict": true` to `tsconfig.app.json`.

- [ ] **Step 6: Verify**

Run: `npm test` then `npm run typecheck`.
Expected: smoke test passes; typecheck reports zero errors. If strict mode surfaces errors, fix them in source — no suppressions.

---

### Task 2: Extract behaviour-neutral cart logic

**Files:**

- Create: `src/lib/cart-storage.ts`, `src/lib/cart.ts`
- Create: `src/test/cart-storage.test.ts`, `src/test/cart.test.ts`
- Modify: `src/context/shop.tsx`

**Interfaces:**

- Consumes: `VariantKey`, `getVariant`, `VARIANTS` from `src/data/site.ts`.
- Produces (slice A shape):
  - `type StoredCart = { variantKey: VariantKey; cartCount: number }`
  - `readCart(storage: Pick<Storage, 'getItem'>): StoredCart | null`
  - `writeCart(storage: Pick<Storage, 'setItem'>, cart: StoredCart): void`
  - `type CartState = { variantKey: VariantKey; cartCount: number }`
  - `type CartAction = { type: 'add'; qty: number } | { type: 'setVariant'; key: VariantKey } | { type: 'reset' }`
  - `cartReducer(state: CartState, action: CartAction): CartState`

- [ ] **Step 1: Write the failing storage tests**

`src/test/cart-storage.test.ts`, using a fake `storage` object with `getItem`/`setItem`:

- `returns null when nothing is stored` — `readCart(empty)` is `null`.
- `reads a valid cart` — stored `{ variantKey: 'mint', cartCount: 3 }` returns exactly that.
- `ignores invalid stored values` — corrupt JSON returns `null`; `{ variantKey: 'nope', cartCount: -4 }` returns `{ variantKey: 'peach', cartCount: 0 }`; `{ variantKey: 'oat', cartCount: NaN }` returns `cartCount: 0`.

- [ ] **Step 2: Run the tests to see them fail**

Run: `npm test src/test/cart-storage.test.ts`
Expected: FAIL, module `src/lib/cart-storage.ts` not found.

- [ ] **Step 3: Implement the storage module**

Move the current parsing and validation from `readCart` in `src/context/shop.tsx` into `src/lib/cart-storage.ts`, changing only the input: accept an injected `storage` instead of reading `window.localStorage` directly. Keep the storage key `hapi-cart`, the fallback variant `'peach'`, and the finite/floor/clamp behaviour exactly as it is today.

- [ ] **Step 4: Run the storage tests**

Run: `npm test src/test/cart-storage.test.ts`
Expected: PASS.

- [ ] **Step 5: Write the failing reducer tests**

`src/test/cart.test.ts`:

- `adds a positive quantity` — from `{ variantKey: 'peach', cartCount: 1 }`, `{ type: 'add', qty: 2 }` gives `3`.
- `ignores a non-positive quantity` — `qty: -5` leaves the state unchanged.
- `changes the variant without changing the count`.
- `reset clears the count`.

- [ ] **Step 6: Run the reducer tests to see them fail**

Run: `npm test src/test/cart.test.ts`
Expected: FAIL, module `src/lib/cart.ts` not found.

- [ ] **Step 7: Implement the reducer**

Create `src/lib/cart.ts` with the exact types and function above. Only `add` changes `cartCount` (by `Math.max(0, Math.floor(qty))`); `setVariant` changes only `variantKey`; `reset` sets `cartCount` to `0`.

- [ ] **Step 8: Refactor the provider to use both modules**

`src/context/shop.tsx`: initial state from `readCart(window.localStorage)`, persistence via `writeCart`, `addToCart` via `cartReducer`. No change to the context value shape or to any component.

- [ ] **Step 9: Verify the whole suite and build**

Run: `npm test`, `npm run typecheck`, `npm run build`.
Expected: all green; no visible site change.

---

### Task 3: Component tests and CI gates

**Files:**

- Create: `src/components/layout/Nav.test.tsx`, `src/sections/Buy.test.tsx`
- Modify: `lefthook.yml`, `.github/workflows/ci.yml`

**Interfaces:**

- Consumes: `ShopProvider` from `src/context/shop.tsx`, `Nav`, `Buy`, `scrollToId` stub from task 1.
- Produces: no new exported APIs; `npm test` wired into pre-commit and CI.

- [ ] **Step 1: Write the failing nav test**

`src/components/layout/Nav.test.tsx`:

- `opens the menu, marks aria-expanded, then closes on Escape and restores focus to the trigger`. Use `userEvent` and query the button by `aria-label="Open menu"` and the dialog by `role="dialog"`.

- [ ] **Step 2: Write the failing quantity test**

`src/sections/Buy.test.tsx`, rendered inside `ShopProvider`:

- `clamps quantity between 1 and 9` — increase/decrease buttons respect the bounds.
- `adds the selected quantity to the bag` — the bag count exposed by `useShop` increases by the chosen qty after clicking "Add to bag".

- [ ] **Step 3: Run the tests to see them fail**

Run: `npm test src/components/layout/Nav.test.tsx src/sections/Buy.test.tsx`
Expected: FAIL on the expected assertions, not on module resolution.

- [ ] **Step 4: Make the failing assertions pass with minimal source changes**

Fix only what the tests expose (for example a missing `aria-expanded`, a focus target, or a timer that needs fake timers). Do not refactor unrelated code.

- [ ] **Step 5: Wire the gates**

Add a `test` step running `npm test` to `lefthook.yml` `pre-commit` (after lint) and to the `quality` job in `.github/workflows/ci.yml` (after lint, before build). Keep the job name in sync with the steps.

- [ ] **Step 6: Verify**

Run: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`.

---

### Task 4: Decision record, drift fixes and docs (end of slice A)

**Files:**

- Create: `docs/decisions/0001-svg-bottle.md`, `0002-matchmedia-pinned-scroll.md`, `0003-lenis-gsap-ticker.md`, `0004-strict-csp.md`, `0005-shop-context-split.md`
- Modify: `src/data/site.ts`, `src/sections/{Anatomy,Buy,Colors,DayInLife,Features,Hero,Reviews,Story,TickerStrip,Faq}.tsx`, `src/components/layout/Footer.tsx`, `index.html`, `CONTRIBUTING.md`, `README.md`

**Interfaces:**

- Consumes: existing content arrays in `src/data/site.ts`.
- Produces: `SECTION_COPY`, `PERKS`, `SPECS` exports; `FAQS` entries gain an `id` field with values `leakproof`, `cold`, `dishwasher`, `warranty`, `shipping`.

- [ ] **Step 1: Move inline prose into the content module**

Add `SECTION_COPY` (eyebrows, headings and paragraphs currently inline in the sections), `PERKS` (from `Buy.tsx`) and `SPECS` (from `Anatomy.tsx`) to `src/data/site.ts`. Update each section to import them. Leave `aria-label`s and button state text in components.

- [ ] **Step 2: Add stable FAQ ids**

Extend each `FAQS` entry with the `id` values listed above; no copy changes.

- [ ] **Step 3: Fix the constant drift**

Import `PRICE` in `Hero.tsx` and `Nav.tsx` instead of the literal `$42`; change the JSON-LD `weight.value` in `index.html` from `345` to `340` so it agrees with `SPECS`.

- [ ] **Step 4: Write the five ADRs**

Each file has Context / Decision / Consequences sections, rewritten from `.ai-memory/DECISIONS.md` for a public reader. No account IDs, paths, or internal tooling details.

- [ ] **Step 5: Update the docs**

`CONTRIBUTING.md`: state the copy boundary explicitly. `README.md`: add the structure entries for `src/lib/cart*.ts`, `src/test/`, `docs/decisions/`, add a Testing section (`npm test`), and add a "What is simulated" section placeholder that task 7 completes.

- [ ] **Step 6: Verify and commit slice A**

Run: `npx prettier --write docs/decisions README.md CONTRIBUTING.md src`, then `npm test`, `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build`.
Then: `git add -A && git commit -m "test: add automated tests and engineering proof"`.
Expected: one commit, clean tree, no visible site change.

---

### Task 5: Versioned cart model and migration (slice B start)

**Files:**

- Modify: `src/lib/cart.ts`, `src/lib/cart-storage.ts`, `src/context/shop.tsx`, `src/context/shop-context.ts`
- Modify: `src/test/cart.test.ts`, `src/test/cart-storage.test.ts`

**Interfaces:**

- Consumes: the task-1/2 seams and the `FAQS`-style explicit values from the spec.
- Produces:
  - `type CartLine = { key: VariantKey; qty: number }`
  - `type CartState = { version: 1; variantKey: VariantKey; lines: CartLine[] }`
  - `type CartAction = { type: 'add'; key: VariantKey; qty: number } | { type: 'setQty'; key: VariantKey; qty: number } | { type: 'remove'; key: VariantKey } | { type: 'setVariant'; key: VariantKey } | { type: 'reset' }`
  - `cartReducer`, `lineCount(state: CartState): number`, `subtotal(state: CartState, price: number): number`
  - `readCart(storage): CartState` and `writeCart(storage, cart: CartState): void` with the versioned shape.

- [ ] **Step 1: Write the failing migration tests**

In `src/test/cart-storage.test.ts`:

- `migrates a legacy cart` — `{ variantKey: 'mint', cartCount: 2 }` becomes `{ version: 1, variantKey: 'mint', lines: [{ key: 'mint', qty: 2 }] }`.
- `returns the default for empty or corrupt storage` — default is `{ version: 1, variantKey: 'peach', lines: [] }`.
- `drops unknown variants and clamps qty` — a line with key `nope` is discarded, and a valid line with qty `-3` is clamped to `1`.
- `round-trips a versioned cart` through `writeCart`/`readCart`.

- [ ] **Step 2: Write the failing reducer tests**

In `src/test/cart.test.ts`: add to an existing line (qty sums), setQty clamps to 1–9, remove deletes only the matching line, setVariant changes `variantKey` only, `lineCount` and `subtotal` with `PRICE`.

- [ ] **Step 3: Run both files to see them fail**

Run: `npm test src/test/cart.test.ts src/test/cart-storage.test.ts`
Expected: FAIL on the new assertions.

- [ ] **Step 4: Implement the versioned model and migration**

Change `cart.ts` and `cart-storage.ts` to the interfaces above. Keep the storage key `hapi-cart`; write only version `1`; migration reads the old shape without throwing.

- [ ] **Step 5: Update the provider and context**

`ShopContextValue` gains `cart: CartState`, `setQty`, `removeLine`, `isCartOpen`, `openCart`, `closeCart`; `cartCount` becomes `lineCount(cart)`. `addToCart(qty)` adds to the currently selected variant's line.

- [ ] **Step 6: Verify**

Run: `npm test`, `npm run typecheck`, `npm run build`.
Expected: all green; the site still renders and the bag badge still reflects the count.

---

### Task 6: Cart drawer and shared focus trap

**Files:**

- Create: `src/lib/use-focus-trap.ts`, `src/components/shop/CartDrawer.tsx`, `src/components/shop/CartDrawer.test.tsx`
- Modify: `src/components/layout/Nav.tsx`, `src/App.tsx`

**Interfaces:**

- Consumes: `useShop` from task 5.
- Produces: `useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean, onEscape: () => void, initialFocus?: RefObject<HTMLElement | null>): void`; `CartDrawer` component with no props.

- [ ] **Step 1: Write the failing drawer tests**

`CartDrawer.test.tsx`, rendered as `<ShopProvider><Nav /><CartDrawer /></ShopProvider>`:

- `opens from the bag button and shows each line` — seeded cart with two variants shows both names and subtotal `PRICE * total qty`.
- `closes the drawer on Escape and restores focus` — focus returns to the bag button.
- `removes a line` — removing one line updates the count and subtotal.

- [ ] **Step 2: Run the tests to see them fail**

Run: `npm test src/components/shop/CartDrawer.test.tsx`
Expected: FAIL, modules not found.

- [ ] **Step 3: Extract and implement the focus trap hook**

Move the keydown/Tab/Escape logic currently inline in `Nav.tsx` into `src/lib/use-focus-trap.ts` with the signature above. `Nav` uses it for the mobile menu; `CartDrawer` uses it for itself. Preserve `setScrollLocked` behaviour.

- [ ] **Step 4: Implement the drawer**

`CartDrawer` renders an `aria-modal` dialog with line items (variant swatch from `getVariant`, name, qty stepper, remove button), line count, subtotal, and a checkout button labelled to make clear no payment is taken. Use the existing `Button`/`Icon` primitives and sticker visual language.

- [ ] **Step 5: Wire it up**

`Nav`'s bag icon calls `openCart()` instead of `navigate('buy')`; mount `<CartDrawer />` inside `ShopProvider` in `App.tsx`.

- [ ] **Step 6: Verify**

Run: `npm test src/components/shop/CartDrawer.test.tsx`, then the full suite and build.
Then manually check the drawer at 390 / 768 / 1024 / 1440 px and with reduced motion enabled: focus order, Escape, scroll lock, no layout shift.

---

### Task 7: Honest newsletter and FAQ deep links (end of slice B)

**Files:**

- Modify: `src/components/layout/Footer.tsx`, `src/sections/Faq.tsx`, `src/components/ui/Accordion.tsx`, `src/lib/scroll.ts`, `README.md`
- Create: `src/components/layout/Footer.test.tsx`, `src/sections/Faq.test.tsx`

**Interfaces:**

- Consumes: `FAQS` ids from task 4.
- Produces: `Accordion` optional props `openIndex?: number` and `onOpenChange?: (index: number) => void` (uncontrolled when omitted); `scrollToFaq(id: string)` in `src/lib/scroll.ts`.

- [ ] **Step 1: Write the failing tests**

- `Footer.test.tsx`: "Shipping & returns" links to `faq-shipping`, "Lifetime warranty" to `faq-warranty`, and clicking one calls `scrollToFaq` with that id.
- `Faq.test.tsx`: given a requested id `shipping`, the matching accordion button has `aria-expanded="true"` and its panel contains the shipping answer.

- [ ] **Step 2: Run the tests to see them fail**

Run: `npm test src/components/layout/Footer.test.tsx src/sections/Faq.test.tsx`
Expected: FAIL on the new assertions.

- [ ] **Step 3: Implement the FAQ focus channel**

Add `scrollToFaq(id)` to `lib/scroll.ts`: dispatch a `CustomEvent` named `hapi:faq` with `{ detail: { id } }` and call `scrollToId('faq')`. `Faq` listens for that event, maps the id to its index in `FAQS`, and owns `openIndex` state. Give each FAQ item a DOM id of `faq-${id}`.

- [ ] **Step 4: Make Accordion controllable**

Add the two optional props; keep the existing uncontrolled behaviour as the default when neither is supplied.

- [ ] **Step 5: Make the newsletter honest**

Replace the "check your inbox" success text with an explicit demo notice ("This is a demo — no email was sent"), add a small visible "Demo form" marker, and complete README → "What is simulated" with the cart, checkout, newsletter and footer-link behaviour.

- [ ] **Step 6: Verify and commit slice B**

Run: `npm test`, `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build`.
Then: `git add -A && git commit -m "feat: complete cart and make demo interactions honest"`.
Expected: one commit, clean tree.

---

### Task 8: Vendor chunk splitting and bundle budget

**Files:**

- Modify: `vite.config.ts`, `package.json`, `.github/workflows/ci.yml`
- Create: `scripts/check-bundle-budget.mjs`

**Interfaces:**

- Consumes: the production build in `dist/assets/`.
- Produces: `npm run budget`; env override `BUDGET_KB` for testing.

- [ ] **Step 1: Prove the budget can fail**

Run: `npm run build && BUDGET_KB=1 npm run budget`
Expected: non-zero exit with a message naming the over-budget chunk. This is the test that the gate is real.

- [ ] **Step 2: Add vendor chunks**

In `vite.config.ts`, add `build.rollupOptions.output.manualChunks` separating `gsap`, `motion` and `react-vendor` (react, react-dom, scheduler) from app code.

- [ ] **Step 3: Implement the budget script**

`scripts/check-bundle-budget.mjs`: read `dist/assets/*.js`, gzip each with `zlib.gzipSync`, sum the sizes, print a per-file table, compare the total against `Number(process.env.BUDGET_KB ?? 200)`, and exit `1` when over. Add `"budget": "node scripts/check-bundle-budget.mjs"` to `package.json`.

- [ ] **Step 4: Add the CI gate**

Add a budget step after build in the `quality` job.

- [ ] **Step 5: Verify**

Run: `npm run build && npm run budget`.
Expected: PASS with the measured gzip total printed.

---

### Task 9: Lazy sections without breaking pins

**Files:**

- Create: `src/components/ui/LazySection.tsx`
- Modify: `src/App.tsx`

**Interfaces:**

- Consumes: `ScrollTrigger` from `src/lib/gsap`.
- Produces: `LazySection({ children, minHeight }: { children: ReactNode; minHeight: string })` — reserves height via a Suspense fallback, then calls `ScrollTrigger.refresh()` after the child mounts.

- [ ] **Step 1: Define the browser test matrix**

Check at 390, 768, 1024 and 1440 px, with motion enabled and with `prefers-reduced-motion: reduce`:

- every lazy section's content appears on scroll with no visible blank gap;
- the pinned Anatomy sequence starts and releases cleanly;
- the pinned DayInLife track scrolls horizontally and releases cleanly;
- no console errors.

- [ ] **Step 2: Add the wrapper**

`LazySection` renders `Suspense` with a fallback carrying the supplied `min-height`, and a child mount effect that calls `ScrollTrigger.refresh()`. Keep the existing `document.fonts.ready` refresh in `App.tsx`.

- [ ] **Step 3: Lazy-load the furthest sections**

In `App.tsx`, wrap `DayInLife`, `Reviews` and `Faq` with `React.lazy` + `LazySection`, using a fallback `minHeight` close to each section's real height.

- [ ] **Step 4: Run the matrix**

Execute step 1. If a pin shifts or leaves dead space, reduce the lazy set (remove `Faq` first) rather than adding more refresh calls.

- [ ] **Step 5: Verify**

Run: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run budget`.

---

### Task 10: Lighthouse artifact and README performance section (end of slice C)

**Files:**

- Create: `docs/lighthouse-mobile.json`
- Modify: `README.md`

**Interfaces:**

- Consumes: the production preview server and the budget command from task 8.
- Produces: a reproducible measurement command and recorded numbers.

- [ ] **Step 1: Capture a throttled mobile run**

Run `npm run preview`, then:
`npx lighthouse http://localhost:4173 --form-factor=mobile --throttling-method=simulate --output=json --output-path=docs/lighthouse-mobile.json --chrome-flags="--headless=new --no-sandbox" --quiet`
Expected: a JSON artifact. If Chrome cannot launch in this environment, record the exact command and the blocker in the README instead of inventing numbers.

- [ ] **Step 2: Replace the README performance paragraph**

State the budget command and threshold, link `docs/lighthouse-mobile.json`, and report FCP / LCP / CLS / TBT from the artifact. Remove the old unverifiable "measured on the live site" paragraph.

- [ ] **Step 3: Verify and commit slice C**

Run: `npm test`, `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run budget`.
Then: `git add -A && git commit -m "perf: split chunks, lazy-load sections and add budgets"`.
Expected: one commit, clean tree, three slice commits total on top of `c990858` and `8187580`.

---

## Self-review

- **Spec coverage:** strict TS (1), tests + CI (1–3), behaviour-neutral A (2, 4), versioned cart + migration (5), cart drawer + focus trap (6), newsletter + footer links (7), ADRs (4), drift fixes (4), manual chunks + lazy sections (8–9), budget + Lighthouse (8, 10), three commits (4, 7, 10). No gaps.
- **Type consistency:** `readCart`/`writeCart` and `cartReducer` change shape exactly once, in task 5, and every later task consumes the versioned types. `CartDrawer` and `Nav` both consume `useFocusTrap` as defined in task 6. `scrollToFaq` is defined in task 7 before `Footer` uses it.
- **Proportion:** the plan fixes interfaces, names and test assertions; it does not transcribe component bodies.
