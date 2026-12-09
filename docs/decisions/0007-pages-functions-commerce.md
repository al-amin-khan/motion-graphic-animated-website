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
