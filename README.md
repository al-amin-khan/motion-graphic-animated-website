# HAPI — Drink happy.

A one-page, scroll-driven marketing site for **HAPI**, a fictional 750 ml insulated water bottle. Built as a motion-graphics showcase: a hand-drawn SVG bottle that explodes into its parts, a horizontal "day in the life" timeline, a colour configurator, and an illustrated founder (Milo) who narrates the whole thing.

> All copy, pricing, reviews, and the brand are invented for this project. The portrait is used as an illustrated mascot.

**Live:** https://hapi-bottle.alaminkhan.me

[![HAPI hero — Drink happy](docs/screenshot-hero.jpg)](https://hapi-bottle.alaminkhan.me)

[![HAPI demo walkthrough](docs/demo.gif)](docs/demo.mp4)

## Stack

| Layer               | Choice                                                                 |
| ------------------- | ---------------------------------------------------------------------- |
| Framework           | React 19 + TypeScript 7                                                |
| Build               | Vite 8                                                                 |
| Styling             | Tailwind CSS v4 (`@theme` tokens, no config file)                      |
| Micro-interactions  | Motion (Framer Motion v15)                                             |
| Scroll choreography | GSAP + ScrollTrigger + `@gsap/react`                                   |
| Smooth scroll       | Lenis, wired to the GSAP ticker                                        |
| Type                | Bricolage Grotesque Variable + Plus Jakarta Sans Variable (fontsource) |

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production bundle
npm run preview  # serve the production build
npm run lint     # oxlint
npm test         # vitest (jsdom + Testing Library)
```

## Structure

```
src/
├─ assets/            # optimised mascot images (progressive blur-up)
├─ components/
│  ├─ brand/          # Logo, Bottle (SVG), VariantPicker, Milo
│  ├─ layout/         # Nav, Footer, HeroSky, Preloader
│  └─ ui/             # Button, Accordion, Marquee, Icons, Decor, primitives
├─ context/shop.tsx   # thin provider over the pure cart modules
├─ data/site.ts       # every string and content array on the page
├─ lib/               # cn, gsap, scroll helpers, cart + cart-storage
├─ test/              # pure-logic tests + jsdom setup
├─ sections/          # Hero → TickerStrip → Anatomy → Features → Story →
│                     # Colors → DayInLife → Reviews → Faq → Buy
├─ App.tsx            # composition, Lenis init, ScrollTrigger refresh
└─ index.css          # design tokens, sticker utilities, keyframes, grain
```

`docs/decisions/` records the architectural choices behind the motion, the SVG
bottle, the CSP and the context split.

## How the motion is built

- **The bottle is SVG, not a photo.** `src/components/brand/Bottle.tsx` is a hand-built 300×760 illustration with named `data-part` hooks (`cap`, `label`, `body`, `base`, `shadow`, `core`). Every section renders the same component; GSAP only touches the one inside the pinned Anatomy stage.
- **Preloader** — a liquid-fill intro that runs once per session (`sessionStorage`) and skips entirely under `prefers-reduced-motion`.
- **Hero** — pointer tilt is a Motion spring (not CSS hover), scroll parallax moves the bottle/Milo at different rates, and the headline uses a word-mask reveal.
- **Anatomy** — the centrepiece. A GSAP timeline, scrubbed by ScrollTrigger, pins a full-viewport composition and explodes the bottle: cap lifts, label slides, body separates, base drops, stainless core fades in, four callouts resolve in sequence. Registered only for `(min-width: 1024px) and (prefers-reduced-motion: no-preference)`.
- **Day in life** — the horizontal track is translated by a pinned ScrollTrigger, with a progress bar driven from the trigger's own progress. Below 1024px it becomes a native snap carousel.
- **Colours / Buy** — one `ShopProvider` owns the selected variant and cart count. Variant changes spring the bottle across every section; the cart count persists in `localStorage`.

Every pinned or scrubbed sequence lives inside `gsap.matchMedia`, so mobile and reduced-motion users get the same content in a still, readable layout. Lenis is wired to the GSAP ticker (`lagSmoothing(0)`) and never starts when motion is reduced.

## Accessibility & performance notes

- Skip link, focus-trapped mobile menu with Escape support, labelled sections, `aria-live` regions for the configurator and cart toast.
- Full `prefers-reduced-motion` path: pinned timelines never initialise, scroll-behaviour falls back to native, and Lenis is not started.
- Bottle is pure SVG (crisp at any size, no image weight); the mascot photo ships three ways — 24 px blur placeholder, 900 px square sticker, 1600 px portrait.
- Fonts are self-hosted via fontsource with `font-display: swap`.
- Static hosting on Cloudflare Pages with a strict CSP, HSTS, `X-Content-Type-Options: nosniff`, and immutable caching for hashed assets. `public/404.html` handles unknown routes (no SPA soft-404s).

Throttled mobile Lighthouse against the production preview: performance **95**, FCP **1.4 s**,
LCP **1.4 s**, CLS **0**, TBT **190 ms**. Raw artifact:
[`docs/lighthouse-mobile.json`](docs/lighthouse-mobile.json). Reproduce it with:

```bash
npm run build && npm run preview
npx lighthouse http://localhost:4173 --form-factor=mobile \
  --throttling-method=simulate --output=json \
  --output-path=docs/lighthouse-mobile.json --chrome-flags="--headless=new --no-sandbox"
```

The JavaScript budget is checked in CI and on demand with `npm run budget`
(currently **210 kB gzip**, measured **198.9 kB**; `build` itself does not run it). Vendored
`gsap`, `motion` and React are split into their own chunks, and the furthest
below-fold sections are lazy-loaded with a reserved height and a ScrollTrigger
refresh after mount.

## Testing

Vitest runs with jsdom and Testing Library (`npm test`). Pure logic — variant lookup,
cart storage parsing and the cart reducer — lives in `src/lib/` and is tested directly.
Component tests cover the mobile menu's focus/Escape contract, the Buy quantity stepper,
checkout errors and the admin dashboard's login/search/detail states. The Pages Functions
are tested directly with fake KV and mocked `fetch`: cart validation, webhook signatures,
current and legacy Stripe shipping shapes, async payment events, KV TTLs, email escaping
and idempotency, session cookies and rate limiting. GSAP timelines are
deliberately not unit-tested: jsdom has no layout, so those sequences are verified in a
real browser instead.

The same suite runs in the pre-commit hook and in CI, before typecheck and build.

## Store setup

The checkout, order email and admin dashboard are real integrations. Nothing works
until you add credentials — without them the site clearly reports that checkout or
orders are unavailable rather than faking success.

1. **KV namespace.** Run `npx wrangler kv namespace create HAPI_ORDERS`, then uncomment
   the `[[kv_namespaces]]` block in `wrangler.toml` and paste the namespace id for the
   production environment (repeat for each preview environment you use). The same store
   holds orders, admin sessions and login-rate-limit counters; order records expire after
   90 days.
2. **Secrets.** Copy `.dev.vars.example` to `.dev.vars`, run `npm run build` once so
   `npx wrangler pages dev` has a `dist` directory to serve, and set the same five
   variables in the Cloudflare Pages dashboard for production: `STRIPE_SECRET_KEY`,
   `STRIPE_WEBHOOK_SECRET`, `ADMIN_PASSWORD_HASH`, `RESEND_API_KEY`, `ORDER_FROM_EMAIL`.
   For production you can also keep them in a git-ignored `.env` and push each one with
   `npx wrangler pages secret put <NAME> --project-name hapi-bottle`. None are committed.
3. **Admin password.** Generate a hash with `npm run hash:password -- "<your password>"`
   and store the result in `ADMIN_PASSWORD_HASH`. Changing it invalidates all sessions.
   Workers' Web Crypto caps PBKDF2 at 100,000 iterations, so that is the count the script
   uses; a higher count parses locally but makes login fail once deployed.
   Sign in at `/admin`. Sessions last 24 hours; five failed attempts per IP in 15 minutes
   are blocked. The dashboard is disallowed in `robots.txt` and served with
   `X-Robots-Tag: noindex`.
4. **Stripe.** In test mode, point a webhook at `https://<your-domain>/api/webhooks/stripe`
   and subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`
   and `checkout.session.async_payment_failed`. Use its signing secret for
   `STRIPE_WEBHOOK_SECRET`. Checkout collects a US or European shipping address and the
   buyer's email; Stripe hosts the payment page. Test cards start with `4242`.
5. **Email.** Verify a sending domain in Resend and put a sender address such as
   `HAPI <orders@your-domain.com>` in `ORDER_FROM_EMAIL`. The confirmation message is
   sent on a paid session, is idempotent per order, and is never used for marketing.

The footer newsletter is still a labelled demo: it validates locally and sends nothing.
Footer links to shipping and warranty open the matching FAQ answer.

Pages Functions in `functions/` are deployed with the static build by `npm run deploy`.
No Stripe or Resend SDK is used: both APIs are called with `fetch`, and Stripe webhook
signatures are verified with Web Crypto.

## Workflow

- Conventional Commits, enforced by a `commit-msg` hook ([commitlint](https://commitlint.js.org/)).
- [Lefthook](https://lefthook.dev/) runs Prettier, oxlint, the test suite and `tsc -b`
  before every commit, and a full production build before every push.
- [Cocogitto](https://docs.cocogitto.io/) derives the semver bump from the commit history:
  `npm run release` updates `package.json`, regenerates `CHANGELOG.md` and tags the release.
- `npm install` installs the hooks automatically, so a fresh clone is ready to commit.
- GitHub Actions runs the same gates on every push and pull request (format, lint,
  test, typecheck, build, bundle budget) and validates pull request commit messages
  with commitlint. Its job is still named "Format, lint, typecheck, build" to match
  the branch-protection required check.
- `develop` is the default branch and the integration branch for all development.
  Work happens on short-lived feature branches merged into `develop`; `main` is
  deployment-only and receives merges from `develop` at release time.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full conventions.

## Deployment

Live at **https://hapi-bottle.alaminkhan.me** on Cloudflare Pages (free tier, static hosting).
The project also answers on `hapi-bottle.pages.dev`; the custom domain is canonical, so
`canonical`, `og:url`, `og:image`, `robots.txt` and `sitemap.xml` all point at it.

```bash
npm run deploy          # build + upload to production
npm run deploy:preview  # build + upload to a `preview` branch
```

`wrangler.toml` pins the project name and `pages_build_output_dir = "dist"`. The first
deploy needs `npx wrangler login`; after that the OAuth token is cached locally.

| File                 | What it sets                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| `public/_headers`    | CSP, HSTS, `nosniff`, `X-Frame-Options`, `Permissions-Policy`; `/assets/*` gets `immutable` one-year caching |
| `public/_redirects`  | `/admin` and `/admin/*` load the app shell; other paths have no client-side routes                           |
| `.nvmrc`             | Node 22 for the build image                                                                                  |
| `public/robots.txt`  | allows crawlers except `/admin`, points at the sitemap                                                       |
| `public/sitemap.xml` | the single page                                                                                              |

### Continuous deployment

Cloudflare Pages can build on every push instead of uploading from a laptop:

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Pick `al-amin-khan/motion-graphic-animated-website`, branch `main`.
3. Framework preset **Vite**, build command `npm run build`, output directory `dist`.

The repository already contains everything the builder needs — no environment variables.
Alternatively, add a GitHub Actions job that runs `npm run deploy` with a
`CLOUDFLARE_API_TOKEN` secret (Account → Cloudflare Pages → Edit).

## Licence

Code and original project files are licensed under the [MIT License](LICENSE).

The mascot portrait artwork belongs to its owner and is used here as a design reference only. It is excluded from the MIT License (see the note in [LICENSE](LICENSE)).
