# 2. Pinned scroll sequences are gated by `matchMedia`

## Context

The Anatomy teardown and the Day-in-life timeline rely on ScrollTrigger pinning and
scrubbing. A first attempt pinned only the stage, which left roughly 900 px of empty
space below the composition; pinning also needs to stay out of the way of reduced-motion
users and small screens.

## Decision

Register both timelines only inside
`gsap.matchMedia().add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', ...)`.
Each pinned element is a `min-h-[100svh]`, `justify-center` container that includes
its own heading and progress bar, so the viewport always holds a complete composition.

## Consequences

Mobile and reduced-motion visitors get the same content as a still, readable layout —
the Day section becomes a native snap carousel. The cost is two layout paths to QA:
the pinned composition needs checking at 1024 px and above, and the static path on
phones. The Anatomy pinned container also needs `lg:pt-24` so the heading clears the
fixed nav.
