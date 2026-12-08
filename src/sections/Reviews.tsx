import { Eyebrow } from '../components/ui/Eyebrow'
import { Reveal, SplitHeading } from '../components/ui/motion-primitives'
import { Stars } from '../components/ui/Stars'
import { REVIEWS, STATS } from '../data/site'
import { cn } from '../lib/cn'

const avatarStyles = {
  mint: 'bg-mint-300',
  peach: 'bg-peach-300',
  butter: 'bg-butter',
} as const

export function Reviews() {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative border-t-2 border-ink/10 bg-cream py-20 md:py-28"
    >
      <div className="container-hapi">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <Eyebrow>Word of mouth</Eyebrow>
            <SplitHeading
              id="reviews-heading"
              text="Loved by people who forget to drink water."
              level={2}
              className="mt-5 max-w-2xl text-[clamp(2.1rem,4.6vw,3.7rem)] leading-[0.98] font-extrabold"
            />
          </div>

          <div className="grid grid-cols-3 divide-x-2 divide-ink/10 overflow-hidden rounded-2xl border-2 border-ink bg-white/60">
            {STATS.map((stat) => (
              <div key={stat.label} className="px-2 py-4 text-center sm:px-4">
                <p className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {stat.value}
                  <span className="text-base font-bold text-ink/45">{stat.suffix}</span>
                </p>
                <p className="mt-1 text-[0.55rem] font-bold tracking-[0.16em] text-ink/45 uppercase sm:text-[0.6rem]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((review, index) => (
            <Reveal key={review.name} delay={index * 0.08} className="h-full">
              <figure className="sticker flex h-full flex-col rounded-3xl bg-white/85 p-6">
                <div className="flex items-center justify-between gap-3">
                  <Stars />
                  <span className="text-[0.56rem] font-bold tracking-[0.16em] text-teal-700 uppercase">
                    Verified buyer
                  </span>
                </div>
                <blockquote className="mt-4 text-[0.92rem] leading-relaxed text-ink/80">
                  “{review.quote}”
                </blockquote>
                <figcaption className="mt-auto flex items-center gap-3 pt-6">
                  <span
                    className={cn(
                      'grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-[0.7rem] font-extrabold',
                      avatarStyles[review.tone],
                    )}
                  >
                    {review.initials}
                  </span>
                  <div>
                    <p className="text-[0.82rem] font-bold">{review.name}</p>
                    <p className="text-[0.68rem] text-ink/50">{review.meta}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center text-[0.7rem] font-medium text-ink/40">
          Collected from verified orders between 2024 and 2026. No incentives, no edits, no
          five-star hostage situations.
        </p>
      </div>
    </section>
  )
}
