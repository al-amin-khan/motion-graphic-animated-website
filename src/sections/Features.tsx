import { Eyebrow } from '../components/ui/Eyebrow'
import { Icon, type IconName } from '../components/ui/Icons'
import { Reveal, SplitHeading } from '../components/ui/motion-primitives'
import { FEATURES } from '../data/site'
import { cn } from '../lib/cn'

const toneStyles = {
  mint: 'bg-mint-300',
  butter: 'bg-butter',
  peach: 'bg-peach-300',
  cream: 'bg-cream-200',
} as const

export function Features() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="relative border-y-2 border-ink/10 bg-mint-50 py-20 md:py-28"
    >
      <div className="container-hapi">
        <div className="grid gap-5 md:grid-cols-[1.1fr_0.9fr] md:items-end">
          <div>
            <Eyebrow dotClassName="bg-peach-500">The short list</Eyebrow>
            <SplitHeading
              text="Built like a tool. Feels like a treat."
              level={2}
              className="mt-5 max-w-2xl text-[clamp(2.2rem,4.8vw,3.9rem)] leading-[0.98] font-extrabold"
            />
          </div>
          <p className="max-w-sm text-[0.95rem] leading-relaxed text-ink/60 md:justify-self-end md:pb-1">
            Four things we refused to compromise on, because a bottle you don’t want to carry is a
            bottle you won’t use.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.07} className="h-full">
              <article className="sticker group flex h-full flex-col rounded-3xl bg-white/80 p-5 transition-transform duration-300 hover:-translate-y-1.5">
                <div
                  className={cn(
                    'grid size-12 place-items-center rounded-2xl border-2 border-ink transition-transform duration-300 group-hover:-rotate-6',
                    toneStyles[feature.tone],
                  )}
                >
                  <Icon name={feature.icon as IconName} className="size-6" strokeWidth={2.2} />
                </div>
                <h3 className="mt-5 font-display text-xl leading-tight font-bold">
                  {feature.title}
                </h3>
                <p className="mt-2 text-[0.84rem] leading-relaxed text-ink/60">{feature.copy}</p>
                <span className="mt-auto pt-6 font-display text-[0.65rem] font-bold tracking-[0.25em] text-ink/25">
                  0{index + 1}
                </span>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
