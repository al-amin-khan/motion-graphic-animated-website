# 1. The bottle is drawn as SVG, not photographed

## Context

The bottle appears in the hero, the exploded anatomy view, the colour configurator
and the buy box. A photograph would need a separate asset per colourway, would blur
when scaled, and could not be taken apart on scroll.

## Decision

Build the bottle as one hand-drawn SVG (`src/components/brand/Bottle.tsx`) with
gradient stops driven by the selected variant. Named `data-part` hooks (`cap`,
`label`, `body`, `base`, `shadow`, `core`) let GSAP animate sub-assemblies in the
pinned anatomy sequence. The glow behind the exploded view is a separate element
in the Anatomy section, not part of the bottle SVG.

## Consequences

One component serves every section, recolours instantly and stays crisp at any
size, at zero image weight. The cost is that the illustration must be maintained
by hand: every new variant needs body, shade, light and cap colours, and a geometry
change has to be reflected in the Anatomy timeline's target selectors.
