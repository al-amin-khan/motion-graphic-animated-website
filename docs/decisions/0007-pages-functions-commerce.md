# 7. Commerce runs in Pages Functions, with no SDKs

## Context

The site is deployed as static output on Cloudflare Pages. Real checkout needs a
server-side secret, a webhook endpoint and an authenticated read of stored orders. A
separate Worker project or a full auth library would add a second deployment and a
dependency surface disproportionate to one product and one admin identity.

## Decision

Use file-based Pages Functions (`functions/api/*`) in the same deployment as the site.
Call Stripe and Resend over `fetch` with form-encoded or JSON bodies instead of their
SDKs. Verify Stripe signatures with Web Crypto. Store orders, sessions and login counters
in one KV namespace. Use a single PBKDF2 password hash from the environment; sessions are
random tokens whose hashes live in KV behind HttpOnly/Strict cookies, with a KV-backed
login limiter. The admin dashboard is a React view at `/admin` behind an in-app login.

## Consequences

One deploy command ships both the marketing site and the commerce backend, and no
third-party SDK enters the bundle. The trade-off is that we own a small amount of
security-sensitive code: PBKDF2 parameters, cookie attributes, session expiry, origin
checks and rate limiting must stay tested. MFA and account recovery are deliberately out
of scope; adding them later means extending this flow, not replacing it. Stripe and
Resend credentials, plus the KV binding, are deployment configuration the owner controls.

## Operational notes

- Stripe moved the collected shipping details to `collected_information.shipping_details`
  (the buyer's name sits beside `address`, not inside it). The webhook reads that shape
  first and falls back to the legacy top-level `shipping_details`, so accounts pinned to
  either API version keep receiving a complete order.
- `checkout.session.completed` only fulfils a paid session. Because Stripe can enable
  asynchronous methods, `checkout.session.async_payment_succeeded` follows the same path
  and `checkout.session.async_payment_failed` records the failure without emailing.
- Order, session and counter records carry explicit KV TTLs (90 days, 24 hours and 15
  minutes). The dashboard follows KV list cursors so the 1,000-key page limit cannot hide
  older orders.
- Workers' Web Crypto rejects PBKDF2 above 100,000 iterations, and the rejection is
  swallowed by `verifyPassword`, which would turn a too-strong hash into a silent 401.
  `parsePasswordHash` therefore rejects out-of-range counts so the login reports 503
  (unconfigured) instead, and `npm run hash:password` generates 100,000 iterations.
- Cloudflare applies `_headers` to static assets, not to Pages Functions responses.
  `functions/json.ts` therefore sets `Cache-Control: no-store` itself; `_headers` covers
  the `/admin` shell and adds `X-Robots-Tag: noindex`.
