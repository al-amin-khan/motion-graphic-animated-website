# Real checkout with Stripe and an orders dashboard — design

_Date: 2026-12-09_

## Intent and why

The cart is complete as a front-end feature, but the checkout button is deliberately a
demo. The owner wants HAPI to read as a finished site: a visitor can select a colour,
build a bag, pay through Stripe and land back on the site, then receive a real order email
with the items, prices and shipping address. The owner also wants a quiet, modern dashboard
to read those orders. All three must be real, test-mode capable features — not decorative
screens — while keeping secrets out of the repository.

## Goals

- A visitor can pay with Stripe Checkout for the cart they built.
- Prices are computed server-side from the site's single `PRICE` constant; the browser
  cannot choose an amount.
- The site still builds and runs with no Stripe credentials; the UI says checkout is
  unavailable instead of pretending.
- Stripe Checkout collects a shipping address and the buyer's email.
- The buyer receives a detailed confirmation email: line items, unit prices, total paid,
  shipping address and an order reference.
- Orders are recorded when a KV binding is present, and the owner can review them in a
  minimal dashboard without opening Stripe.
- The dashboard is protected, not a public list of customer emails.
- The existing strict CSP, static deployment and branch workflow remain valid.

## Non-goals

- No live keys, account IDs or webhook secrets in the repo.
- No inventory, accounts, discounts, tax or shipping logic.
- No refunds UI or fulfilment workflow beyond recording the paid session and emailing the
  buyer. No marketing email: the message is transactional only.
- No client-side card fields: Stripe hosts the payment page, so card data never touches
  this origin. No email provider SDK: both external APIs are called with `fetch`.

## Constraints

- Hosting is Cloudflare Pages, deployed with `npm run deploy` (`wrangler pages deploy ./dist`);
  Pages Functions live in `/functions` and are bundled by that same deploy.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `ADMIN_PASSWORD_HASH`, `RESEND_API_KEY`
  and `ORDER_FROM_EMAIL` come from Pages environment variables, or `.dev.vars` locally.
  `.dev.vars` is git-ignored; `.dev.vars.example` carries placeholders. KV is mandatory
  for sessions and orders.
- `public/_headers` keeps `connect-src 'self'` and `form-action 'self'`. Navigating to
  Stripe's hosted Checkout URL is a top-level navigation, so no CSP edit is needed.
- Site copy stays in `src/data/site.ts`; British spelling applies.
- Development continues on a feature branch off `develop`; `main` is deployment-only.

## Approaches considered

1. **Pages Functions + direct Stripe REST (chosen).** Two small TypeScript handlers call
   `https://api.stripe.com` with `fetch` and form-encoded bodies; webhook signatures are
   verified with Web Crypto. No new runtime, no Worker project, no dependency.
2. **Stripe SDK inside a Worker.** The official SDK needs a fetch HTTP client shim in a
   Workers runtime and adds a dependency; the two calls this site needs do not justify it.
3. **Stripe Payment Links.** Real payments with no code, but the chosen colour and cart
   lines cannot travel with the order. Rejected by the owner in favour of a real checkout.
4. **Cloudflare Access for the dashboard.** Strongest auth with the least code, but the
   owner explicitly wants an in-app login, so it is not used.
5. **A full auth library (for example Better Auth).** Battle-tested, but it brings a
   database adapter, migrations and a wider dependency surface than one admin identity
   needs. A small, reviewed PBKDF2 + KV-session flow is proportionate here.

## Decisions

- **`functions/api/checkout.ts`** accepts JSON `{ lines: [{ key, qty }] }`, validates each
  key against `VARIANTS`, clamps qty to 1–9, rejects an empty or oversized cart, and builds
  `line_items` with `price_data` (`unit_amount = PRICE * 100`, `currency: usd`, product name
  from the variant). `mode: 'payment'`; `success_url` and `cancel_url` derive from the
  request origin so localhost, `pages.dev` and the custom domain all work. Returns
  `{ url }` for the browser to navigate to.
- **Missing key** returns 503 with a plain message; the UI shows "checkout is unavailable
  right now" and does not clear or fake anything.
- **`functions/api/webhooks/stripe.ts`** verifies `Stripe-Signature` (HMAC-SHA256 with Web
  Crypto and a constant-time compare), handles `checkout.session.completed`, and writes a
  record to the optional `HAPI_ORDERS` KV binding under `order:{session.id}` with email,
  amount, currency, payment status and line items. Without the binding it returns 200 and
  makes no claim of persistence. Invalid signatures return 400.
- **Frontend.** The drawer's disabled demo button becomes a real checkout button; it POSTs
  the current lines to `/api/checkout` and navigates to the returned URL on success.
  `Buy.tsx` gets the same action for consistency. A `?checkout=success` return clears the
  cart and shows a brief confirmation; `?checkout=cancelled` leaves the cart untouched.
- **Tests.** Pure helpers for validation, request-body construction, HTML escaping and the
  email body are unit-tested; the webhook signature helper is tested against a locally
  generated HMAC. Component tests cover the button's success and failure paths with
  `fetch` mocked, and the dashboard's login/unconfigured/order-list states with the API
  mocked.

## Shipping and the order email

- **Shipping collection.** The Checkout Session includes
  `shipping_address_collection.allowed_countries` from a `SHIPPING_COUNTRIES` constant in
  `src/data/site.ts`: the United States plus Europe — the 27 EU member states and GB, NO,
  CH and IS. Canada and Australia are excluded. Stripe collects the address and buyer
  email before payment; the site never renders a card or address form itself. Stripe
  validates the exact country list at session creation, so the implementation will check
  each code against Stripe's supported set before shipping the build.
- **Order draft.** After session creation, the function writes `order:{session.id}` to KV
  with the cart lines, unit prices and created date. The webhook does not need to expand
  Stripe line items to know what was bought.
- **On `checkout.session.completed` with `payment_status: paid`** the webhook updates that
  record with `customer_details.email`, `shipping_details.address`, `amount_total`,
  `currency`, `payment_status` and the Stripe event id, then sends the email.
- **Email.** Transactional HTML + plain text via `POST https://api.resend.com/emails` with
  a Bearer key from the environment and `Idempotency-Key: hapi-order/<session.id>`.
  Content: order reference, date, a line-item table (variant, qty, unit price, line total),
  subtotal, total paid, formatted shipping address, and `hello@hapi.water` for help.
  Every interpolated value is HTML-escaped before it goes into the template — the address
  is attacker-controlled input.
- **Idempotency and failure.** The KV record stores `emailStatus` and the Resend message
  id; a redelivered webhook that sees `emailStatus: sent` does not send again. If
  `RESEND_API_KEY` is absent or Resend fails, the order is still recorded with
  `emailStatus: not_configured`/`failed`; the webhook returns 200 only after it has stored
  the order, and returns 500 on a send failure so Stripe retries. No email is claimed as
  sent unless the provider returned an id.
- Stripe's own payment receipt may also arrive; the detailed message above is the order
  confirmation, not a replacement for Stripe's receipt.

## Orders dashboard

- **Route.** `/admin` renders a small React app in the same bundle, selected by pathname in
  `main.tsx`. `public/_redirects` maps `/admin` to `/index.html` with a 200 so a direct
  visit works on Cloudflare Pages. The marketing site is unchanged.
- **Data.** `functions/api/orders.ts` lists keys from `HAPI_ORDERS` with the `order:` prefix,
  parses the records and returns them newest first. Without the binding it returns an
  explicit "orders storage is not configured" state rather than an empty success.
- **Interface.** A quiet, editorial layout: four summary figures (orders, revenue, average
  order, last order date); a table of orders with date, id, email, colourway, quantity,
  amount, payment status and email status; a status pill; search by email or id; and a
  detail panel showing line items, the formatted shipping address, the Resend message id
  and the raw Stripe session id. Empty and unconfigured states are designed, not blank.
- **Protection is an in-app login**, at the owner's request. There is one admin identity:
  no public sign-up, no roles, no user table.
  - Password hashes live in `ADMIN_PASSWORD_HASH`, generated offline by
    `scripts/hash-admin-password.mjs` (PBKDF2-SHA256, 310 000 iterations, random salt;
    format `pbkdf2$310000$<salt>$<hash>`). The Worker verifies with Web Crypto and a
    constant-time compare. Plaintext never enters the repo or the browser.
  - `POST /api/admin/login` accepts a JSON password, caps the body at 4 kB, requires the
    `Origin` header to match the request origin, and rate-limits to 5 attempts per 15
    minutes per hashed client IP using the KV store. Failures are generic 401s.
  - Success creates a random 32-byte session token; only its SHA-256 hash is stored in KV
    under `session:<hash>` with a 24-hour TTL. The cookie is `HttpOnly`, `Secure` on HTTPS,
    `SameSite=Strict`, `Path=/`, 24 hours. No token is ever put in `localStorage`.
  - The stored session carries a fingerprint of the current password hash; changing the
    hash and redeploying invalidates every existing session.
  - `POST /api/admin/logout` deletes the session key and clears the cookie.
  - `GET /api/orders` checks the cookie on every request, hashes it, looks up the session,
    verifies its fingerprint and expiry, and returns 401 before touching any order data.
  - `/admin/*` and `/api/*` responses carry `Cache-Control: no-store`; errors are generic
    and never include stack traces. Same-origin only means no CORS configuration is added.
- **Threat model (STRIDE-lite).** Trust boundaries: the public login POST, the orders GET,
  the Stripe webhook, and the KV store. Assets: the admin password, customer emails and
  payment amounts. Spoofing is stopped by password verification and signed session cookies;
  tampering by webhook signature verification and origin checks; information disclosure by
  authorization on every request and generic errors; denial of service by the KV-backed
  login limiter and a body-size cap; elevation of privilege by there being exactly one
  non-self-service identity. Repudiation is limited to security events in logs, never
  passwords or tokens.
- **Retention and PII.** Sessions expire in 24 hours, login counters in 15 minutes, orders
  (including email and shipping address) in 90 days. Purpose is fulfilment and customer
  confirmation only; no analytics copy is kept. The owner deletes KV keys with the Wrangler
  CLI. The email address is used once for the confirmation and never for marketing.
- **Non-goals for v1:** MFA, account recovery, public sign-up, refunds, fulfilment actions,
  editing orders, charts beyond the four figures, and a public orders endpoint. An email
  OTP second factor can be added later if wanted.

## What is left to the builder

- Exact key name for the KV binding and whether to include a commented binding block in
  `wrangler.toml`.
- Whether the success banner lives in the Buy section or a small global notice.
- Exact copy for unavailable/success/cancel states (still routed through `site.ts`).
- How the owner generates and stores `ADMIN_PASSWORD_HASH` on first deploy, whether the
  dashboard's login screen uses the same visual language as the store or a plainer
  utilitarian shell, and the verified sender identity in `ORDER_FROM_EMAIL`.
