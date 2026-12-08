# HAPI — Drink happy.

A one-page, scroll-driven marketing site for **HAPI**, a fictional 750 ml insulated water bottle. Built as a motion-graphics showcase: a hand-drawn SVG bottle that explodes into its parts, a horizontal "day in the life" timeline, a colour configurator, and an illustrated founder (Milo) who narrates the whole thing.

> All copy, pricing, reviews, and the brand are invented for this project. The portrait is used as an illustrated mascot.

**Live:** https://hapi-bottle.alaminkhan.me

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
```

## Structure

```
src/
├─ assets/            # optimised mascot images (progressive blur-up)
├─ components/
│  ├─ brand/          # Logo, Bottle (SVG), VariantPicker, Milo
│  ├─ layout/         # Nav, Footer, HeroSky, Preloader
│  └─ ui/             # Button, Accordion, Marquee, Icons, Decor, primitives
├─ context/shop.tsx   # variant + cart state
├─ data/site.ts       # every string and content array on the page
├─ lib/               # cn, gsap, lenis-based scroll helpers
├─ sections/          # Hero → TickerStrip → Anatomy → Features → Story →
│                     # Colors → DayInLife → Reviews → Faq → Buy
├─ App.tsx            # composition, Lenis init, ScrollTrigger refresh
└─ index.css          # design tokens, sticker utilities, keyframes, grain
```

## How the motion is built

- **Preloader** — liquid-fill intro that runs once per session and skips entirely under `prefers-reduced-motion`.
- **Hero** — pointer-tilt on the bottle (spring-damped), scroll parallax, word-mask headline, and staggered sticker pops.
- **Anatomy** — the centrepiece. A pinned GSAP timeline scrubs an exploded view: cap lifts, label slides, body parts, base drops, and four callouts reveal in sequence. Desktop-only (`min-width: 1024px`) via `gsap.matchMedia`.
- **Day in life** — horizontal track translated by a pinned ScrollTrigger, with a progress bar driven from the trigger's own progress.
- **Colours / Buy** — Motion spring transitions on variant change, shared state through `ShopProvider`.

Every pinned or scrubbed sequence is registered inside `gsap.matchMedia`, so mobile and reduced-motion users get the plain, still-laid-out version of the same content.

## Accessibility & performance notes

- Skip link, focus-trapped mobile menu with Escape support, labelled sections, `aria-live` regions for the configurator and cart toast.
- Full `prefers-reduced-motion` path: pinned timelines never initialise, scroll-behaviour falls back to native, and Lenis is not started.
- Bottle is pure SVG (crisp at any size, no image weight); the mascot photo ships three ways — 24 px blur placeholder, 900 px square sticker, 1600 px portrait.
- Fonts are self-hosted via fontsource with `font-display: swap`.

## Workflow

- Conventional Commits, enforced by a `commit-msg` hook ([commitlint](https://commitlint.js.org/)).
- [Lefthook](https://lefthook.dev/) runs Prettier, oxlint and `tsc -b` on staged files before
  every commit, and a full production build before every push.
- [Cocogitto](https://docs.cocogitto.io/) derives the semver bump from the commit history:
  `npm run release` updates `package.json`, regenerates `CHANGELOG.md` and tags the release.
- `npm install` installs the hooks automatically, so a fresh clone is ready to commit.
- GitHub Actions runs the same gates on every push and pull request (format, lint,
  typecheck, build) and validates pull request commit messages with commitlint.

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
| `public/_redirects`  | none — the site has no client-side routes                                                                    |
| `.nvmrc`             | Node 22 for the build image                                                                                  |
| `public/robots.txt`  | allows all crawlers, points at the sitemap                                                                   |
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

The mascot artwork belongs to its owner and is used here as a design reference. Everything else is free to learn from.
