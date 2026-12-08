import { Marquee } from '../components/ui/Marquee'

const ITEMS = [
  '24 hours cold',
  '92% recycled steel',
  '750 ml of good news',
  'Lifetime warranty',
  'Free shipping over $50',
  'No plastic taste',
]

export function TickerStrip() {
  return (
    <section
      aria-label="HAPI at a glance"
      className="relative z-10 border-y-2 border-ink bg-ink py-3.5 text-cream"
    >
      <Marquee items={ITEMS} itemClassName="text-cream" />
    </section>
  )
}
