# 3. Lenis is driven by the GSAP ticker

## Context

Lenis smooth scroll and ScrollTrigger both run animation frames. Running them on
separate loops makes scrubbed timelines lag behind the scroll position, especially
during fast wheel input.

## Decision

Use one clock: `lenis.on('scroll', ScrollTrigger.update)` and
`gsap.ticker.add(t => lenis.raf(t * 1000))`, with `gsap.ticker.lagSmoothing(0)`.
Lenis is not created at all when `prefers-reduced-motion: reduce` is set, and
`ScrollTrigger.refresh()` runs once after `document.fonts.ready`.

## Consequences

Pinning and scrubbing stay in sync with the smoothed scroll. The cost is a single
global integration point in `App.tsx`: anything that changes scroll height (lazy
sections, late images, accordions opening) must trigger a refresh, or pinned
measurements go stale.
