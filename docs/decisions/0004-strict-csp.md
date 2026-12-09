# 4. Strict Content Security Policy on Cloudflare Pages

## Context

The site is fully self-hosted: no analytics script, no third-party font, no embed.
A permissive CSP would add attack surface for no benefit.

## Decision

`public/_headers` sets `font-src 'self'` and keeps scripts and connections on
`'self'`, with two explicit exceptions: Cloudflare Pages injects the Web Analytics
beacon (`static.cloudflareinsights.com` for the script, `cloudflareinsights.com`
for the connection), and `style-src` allows `'unsafe-inline'` because React and
GSAP write inline styles at runtime. HSTS and `nosniff` ship with it.

## Consequences

An injected script has no origin to talk to. The trade-off is explicit: adding
analytics, a widget or any external beacon requires a matching CSP edit first,
and `'unsafe-inline'` for styles remains a deliberate exception rather than an
oversight.
