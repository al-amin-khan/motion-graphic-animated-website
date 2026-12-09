# Stripe Checkout, Order Email and Admin Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn HAPI into a working test-mode store: Stripe Checkout with shipping collection, a KV-backed order record, a transactional buyer email, and a password-protected orders dashboard.

**Architecture:** Pure TypeScript helpers in `src/lib/` own validation, Stripe request construction, webhook verification, password/session logic and email rendering. Pages Functions in `functions/` are thin handlers calling `fetch`. The marketing React app gains a checkout action; a pathname branch in `main.tsx` renders the admin app at `/admin`. KV stores sessions, rate-limit counters and orders. Secrets come only from the environment.

**Tech Stack:** React 19, TypeScript 7, Vite 8, Vitest + jsdom, Cloudflare Pages Functions, Stripe REST, Resend REST, Web Crypto, KV.

**Spec:** `docs/superpowers/specs/2026-12-09-stripe-checkout-design.md`

## Global Constraints

- No secrets in source or git history. `.dev.vars` is git-ignored; `.dev.vars.example` has placeholders.
- Server computes all prices from `PRICE`; the browser may send only variant keys and quantities.
- Every protected endpoint authorizes before reading data. Generic errors, no stack traces.
- Session cookies are HttpOnly, Secure on HTTPS, SameSite=Strict, 24 h; no token in localStorage.
- Webhook signatures verified with HMAC-SHA256 and constant-time comparison.
- All interpolated buyer data HTML-escaped before the email template.
- Site copy lives in `src/data/site.ts`; British spelling.
- One feature branch `feat/stripe-checkout` off `develop`; `main` remains deployment-only.
- Gates after every task: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run budget`, `npm run format:check`.

## Review Focus

1. Unknown variant key or qty outside 1–9 in the checkout POST — must be rejected, never priced. Test: `rejects invalid cart lines` in task 1.
2. Forged `Stripe-Signature` or a replayed old timestamp — must return 400. Test: `rejects a bad signature` in task 1.
3. Buyer-controlled address/email carrying HTML — must be escaped in the confirmation email. Test: `escapes buyer data` in task 1.
4. Missing cookie, expired session or changed password hash on `/api/orders` — must return 401 before any order read. Test: `requires a valid session` in task 3.
5. Webhook redelivery after a successful send — must not email twice. Test: `is idempotent` in task 2.
6. Missing Stripe/Resend/KV configuration — must degrade to explicit unavailable states, never fake success. Tests in tasks 2 and 5.

---

### Task 1: Pure helpers and configuration

**Files:**

- Modify: `src/data/site.ts` (`SHIPPING_COUNTRIES`, `ORDER_COPY`, `ADMIN_COPY`)
- Create: `src/lib/orders.ts`, `src/lib/checkout.ts`, `src/lib/auth.ts`, `src/lib/email.ts`, `src/lib/stripe-webhook.ts`
- Create: `src/test/{orders,checkout,auth,email,stripe-webhook}.test.ts`
- Create: `tsconfig.functions.json`; modify `tsconfig.json`, `src/test/setup.ts`
- Create: `.dev.vars.example`; modify `.gitignore`, `wrangler.toml`, `public/_headers`, `public/_redirects`

**Interfaces:**

- `type OrderStore = { get(key: string): Promise<string | null>; put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>; list(options?: { prefix?: string }): Promise<{ keys: Array<{ name: string }> }>; delete(key: string): Promise<void> }`
- `type OrderRecord = { id: string; createdAt: string; lines: CartLine[]; amountTotal: number; currency: string; paymentStatus: string; email?: string; address?: Record<string, string>; emailStatus: 'pending' | 'sent' | 'failed' | 'not_configured'; emailId?: string; eventId?: string }`
- `parseCart(input: unknown): CartLine[] | null`
- `buildCheckoutParams(lines: CartLine[], origin: string): URLSearchParams`
- `hashPassword(password: string, salt: string, iterations: number): Promise<Uint8Array>`, `verifyPassword(password: string, stored: string): Promise<boolean>`, `sha256Hex(value: string): Promise<string>`, `constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean`, `sessionCookie(token: string, secure: boolean): string`
- `verifyStripeSignature(payload: string, header: string, secret: string, now?: number): Promise<boolean>`
- `escapeHtml(value: string): string`, `buildOrderEmail(order: OrderRecord): { subject: string; html: string; text: string }`

- [ ] **Step 1: Write failing helper tests**

Cover: valid cart parsed; `rejects invalid cart lines` (unknown key, qty 0/10, >4 lines, non-array); checkout params contain `mode=payment`, `unit_amount=4200`, shipping countries US+EU and no CA/AU; `verifyPassword` true/false against a hash generated in-test with the same PBKDF2 parameters; `constantTimeEqual`; `sha256Hex`; `sessionCookie` includes HttpOnly/Strict/Secure when asked; `verifyStripeSignature` accepts a locally generated HMAC and `rejects a bad signature` plus an old timestamp; `escapeHtml` and `escapes buyer data` through `buildOrderEmail`; order key/parse round-trip and summary figures.

- [ ] **Step 2: Run them and confirm RED**

Run: `npm test src/test/orders.test.ts src/test/checkout.test.ts src/test/auth.test.ts src/test/email.test.ts src/test/stripe-webhook.test.ts`

- [ ] **Step 3: Add Web Crypto to the test setup**

`src/test/setup.ts`: import `webcrypto` from `node:crypto` and define `globalThis.crypto` when `subtle` is absent, so PBKDF2/HMAC tests run in jsdom.

- [ ] **Step 4: Implement the helpers**

Implement the exact interfaces above. `SHIPPING_COUNTRIES`: US + EU 27 + GB, NO, CH, IS. Price from `PRICE * 100`. Stripe params use `price_data` and `shipping_address_collection[allowed_countries][]`. Webhook verification parses `t=`/`v1=`, rejects timestamps older than five minutes, compares with `constantTimeEqual`.

- [ ] **Step 5: Add configuration**

`.dev.vars.example` with placeholder values for all five secrets; add `.dev.vars` to `.gitignore`. Commented `[[kv_namespaces]]` example in `wrangler.toml`. `public/_redirects`: `/admin /index.html 200`. `public/_headers`: `Cache-Control: no-store` for `/admin/*` and `/api/*`. `tsconfig.functions.json` includes `functions` with DOM lib; add it to root references.

- [ ] **Step 6: Verify GREEN**

Run the helper test command, then full gates.

---

### Task 2: Stripe Functions (checkout and webhook)

**Files:** Create `functions/api/checkout.ts`, `functions/api/webhooks/stripe.ts`; modify `src/test/` tests for idempotency and unavailable states.

**Interfaces:**

- `Env` in `functions/env.ts`: the five secret strings plus `HAPI_ORDERS: OrderStore`.
- `onRequestPost(context: { request: Request; env: Env }): Promise<Response>` in each handler.

- [ ] **Step 1: Write failing handler tests**

`checkout` accepts a valid cart and returns `{ url }`; returns 503 when `STRIPE_SECRET_KEY` is absent; rejects a bad cart with 422. Webhook returns 400 on bad signature, writes a paid order from a signed event, is `idempotent` when the record already has `emailStatus: sent`, and records `not_configured` when `RESEND_API_KEY` is absent. Mock Stripe/Resend `fetch` and KV with in-memory fakes.

- [ ] **Step 2: Run to see them fail**

- [ ] **Step 3: Implement the checkout handler**

Read JSON (cap 4 kB), `parseCart`, `buildCheckoutParams` with the request origin, POST to Stripe with Bearer key, write `order:<session.id>` draft to KV, return `{ url: session.url }`. Generic 502 on Stripe failure.

- [ ] **Step 4: Implement the webhook handler**

Verify signature, ignore irrelevant event types, on `checkout.session.completed` with `payment_status: paid` update the KV record with email/address/amount, send via Resend with `Idempotency-Key`, store `emailStatus`/`emailId`, return 200; return 500 on send failure so Stripe retries.

- [ ] **Step 5: Verify GREEN and run full gates**

---

### Task 3: Admin auth Functions

**Files:** Create `functions/api/admin/login.ts`, `functions/api/admin/logout.ts`, `functions/api/orders.ts`; add tests.

- [ ] **Step 1: Write failing tests**

Login: valid hash sets a Strict/HttpOnly cookie and creates a KV session; wrong password gives generic 401; 6th attempt gives 429; request with a foreign `Origin` gives 403; missing `ADMIN_PASSWORD_HASH` gives 503. Orders: `requires a valid session` — no/expired/mismatched-fingerprint cookie gives 401 before KV `list` is called; valid session returns orders newest first; missing KV gives 503.

- [ ] **Step 2: Run to see them fail**

- [ ] **Step 3: Implement the handlers**

`login`: JSON body cap, origin check, hashed-IP KV counter (5/15 min), `verifyPassword`, random 32-byte token via `crypto.getRandomValues`, store `session:<sha256>` with `{ fingerprint, expiresAt }` and TTL, set cookie. `logout`: delete session, clear cookie. `orders`: parse cookie, hash, KV lookup, fingerprint/expiry check, list and parse `order:*` records sorted by `createdAt` descending.

- [ ] **Step 4: Verify GREEN and run full gates**

---

### Task 4: Client checkout integration

**Files:** Create `src/lib/start-checkout.ts`, `src/components/layout/CheckoutNotice.tsx`; modify `src/context/shop-context.ts`, `src/context/shop.tsx`, `src/sections/Buy.tsx`, `src/components/shop/CartDrawer.tsx`, `src/App.tsx`, `src/data/site.ts` (checkout copy).

- [ ] **Step 1: Write failing tests**

`startCheckout` posts lines to `/api/checkout` and returns the URL; surfaces a friendly error on 503. Buy/drawer buttons show the real checkout label and report errors via toast without clearing the cart. `clearCart` resets the cart and the persisted record. `CheckoutNotice` renders success/cancel copy from the query string.

- [ ] **Step 2: Run to see them fail**

- [ ] **Step 3: Implement**

Add `clearCart` to the shop context and provider. `startCheckout(lines)` uses `fetch` and `window.location.assign`. Replace the disabled demo button in `CartDrawer` with a real checkout button; add a second button in `Buy`. Mount `CheckoutNotice` in `App`; on `?checkout=success` call `clearCart()`.

- [ ] **Step 4: Verify GREEN and run full gates**

---

### Task 5: Admin dashboard

**Files:** Create `src/admin/{AdminApp,AdminLogin,AdminDashboard}.tsx` and tests; modify `src/main.tsx`.

- [ ] **Step 1: Write failing tests**

Login screen renders and submits; 401 keeps the login screen; successful login renders the four figures and order table; search filters by email/id; unconfigured state is explicit; detail panel shows the address and email status.

- [ ] **Step 2: Run to see them fail**

- [ ] **Step 3: Implement**

`main.tsx` selects `AdminApp` when `location.pathname.startsWith('/admin')`. `AdminApp` fetches `/api/orders`, shows login on 401, logout button on success. `AdminDashboard` uses the existing Tailwind tokens for a quiet editorial layout: cream background, ink borders, four figure cards, table with status pills, search field, and a detail panel. No charts library.

- [ ] **Step 4: Verify GREEN and run full gates**

---

### Task 6: Documentation and final verification

**Files:** Modify `README.md`, `CONTRIBUTING.md`; create `docs/decisions/0007-pages-functions-commerce.md`; `.ai-memory/` updated outside git.

- [ ] **Step 1: Document setup**

README: environment variables, KV namespace creation and binding, Stripe webhook endpoint/secret, Resend verified sender, password hash script, local `wrangler pages dev`, test-mode card 4242, and the fact that no keys are in the repo. Add an ADR for the Pages Functions + direct REST choice.

- [ ] **Step 2: Verify**

Run all gates and a browser pass on `/` and `/admin` (without keys, both must show explicit unavailable states). Capture screenshots only if needed to debug layout. Commit as `feat: add stripe checkout, order emails and admin dashboard`, merge `--no-ff` into `develop`, push.

## Self-review

Spec coverage: checkout (2), shipping (1), orders (2/3), email (2), dashboard (5), auth (3), docs (6), review focus items 1–6 (1/2/3). No gaps. Types stay consistent: `OrderRecord` is defined once in task 1 and consumed by tasks 2, 3 and 5; `CartLine` comes from `src/lib/cart.ts`. The plan fixes interfaces and test names, not component bodies.
