import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Button } from '../components/ui/Button'
import { Eyebrow } from '../components/ui/Eyebrow'
import { Icon } from '../components/ui/Icons'
import { SplitHeading } from '../components/ui/motion-primitives'
import { DAY, PRICE, SECTION_COPY } from '../data/site'
import { cn } from '../lib/cn'
import { gsap } from '../lib/gsap'
import { scrollToId } from '../lib/scroll'

const toneStyles = {
  mint: 'bg-mint-200',
  cream: 'bg-cream',
  butter: 'bg-butter',
  peach: 'bg-peach-300',
} as const

export function DayInLife() {
  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const pin = pinRef.current
        const track = trackRef.current
        const bar = barRef.current
        if (!pin || !track || !bar) return

        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 64)

        gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              bar.style.transform = `scaleX(${self.progress})`
            },
          },
        })
      })

      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="day"
      ref={sectionRef}
      aria-labelledby="day-heading"
      className="relative bg-peach-200"
    >
      <div
        ref={pinRef}
        className="flex flex-col py-14 md:py-16 lg:min-h-[100svh] lg:justify-center"
      >
        <div className="container-hapi flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow className="border-ink/10 bg-cream/60">{SECTION_COPY.day.eyebrow}</Eyebrow>
            <SplitHeading
              id="day-heading"
              text={SECTION_COPY.day.heading}
              level={2}
              className="mt-4 max-w-xl text-[clamp(2.1rem,4.6vw,3.7rem)] leading-[0.98] font-extrabold"
            />
          </div>
          <p className="flex items-center gap-2 pb-1 font-display text-[0.62rem] font-bold tracking-[0.22em] text-ink/40 uppercase">
            <span className="lg:hidden">Swipe</span>
            <span className="hidden lg:inline">Scroll sideways</span>
            <Icon name="arrow" className="size-4" />
          </p>
        </div>

        <div className="mt-8 overflow-x-auto pb-1 lg:overflow-hidden">
          <div
            ref={trackRef}
            className="flex w-max snap-x snap-mandatory gap-4 px-5 will-change-transform md:gap-6 md:px-8 lg:px-[max(2rem,calc((100vw-78rem)/2+2rem))]"
          >
            {DAY.map((moment, index) => (
              <article
                key={moment.time}
                className={cn(
                  'relative flex h-[clamp(270px,38vh,345px)] w-[min(78vw,340px)] shrink-0 snap-center flex-col justify-between rounded-[1.6rem] border-2 border-ink p-6 shadow-[5px_5px_0_0_var(--color-ink)]',
                  toneStyles[moment.tone],
                )}
              >
                <div className="flex items-start justify-between">
                  <span className="font-display text-[0.58rem] font-bold tracking-[0.2em] text-ink/40 uppercase">
                    Moment 0{index + 1}
                  </span>
                  <span className="grid size-10 place-items-center rounded-full border-2 border-ink bg-cream/70">
                    <Icon name={moment.icon} className="size-5" />
                  </span>
                </div>

                <div>
                  <p className="font-display text-[clamp(2.6rem,5.5vw,3.4rem)] leading-none font-extrabold tracking-[-0.04em]">
                    {moment.time}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold">{moment.title}</h3>
                  <p className="mt-1.5 text-[0.84rem] leading-relaxed text-ink/65">{moment.copy}</p>
                </div>
              </article>
            ))}

            <article className="flex h-[clamp(270px,38vh,345px)] w-[min(76vw,300px)] shrink-0 snap-center flex-col justify-between rounded-[1.6rem] border-2 border-ink bg-teal-800 p-6 text-cream shadow-[5px_5px_0_0_var(--color-ink)]">
              <Icon name="drop" className="size-8 text-mint-300" />
              <div>
                <p className="font-display text-2xl leading-tight font-extrabold">
                  {SECTION_COPY.day.cardTitle}
                </p>
                <p className="mt-1 text-[0.82rem] leading-relaxed text-cream/60">
                  {SECTION_COPY.day.cardCopy}
                </p>
                <Button
                  variant="butter"
                  size="sm"
                  className="mt-4"
                  onClick={() => scrollToId('buy')}
                >
                  Get yours — ${PRICE}
                </Button>
              </div>
            </article>

            <div className="w-4 shrink-0 md:w-8" aria-hidden="true" />
          </div>
        </div>

        <div className="container-hapi mt-6 hidden items-center gap-4 lg:flex">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-ink/15">
            <div ref={barRef} className="h-full origin-left scale-x-0 rounded-full bg-ink" />
          </div>
          <span className="font-display text-[0.6rem] font-bold tracking-[0.2em] text-ink/40 uppercase">
            One bottle, five moments
          </span>
        </div>
      </div>
    </section>
  )
}
