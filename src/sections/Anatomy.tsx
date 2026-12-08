import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Bottle } from '../components/brand/Bottle'
import { Eyebrow } from '../components/ui/Eyebrow'
import { SplitHeading } from '../components/ui/motion-primitives'
import { useShop } from '../context/shop-context'
import { CALLOUTS, getVariant } from '../data/site'
import { cn } from '../lib/cn'
import { gsap } from '../lib/gsap'

const SPECS = [
  { label: 'Weight', value: '340 g' },
  { label: 'Height', value: '26 cm' },
  { label: 'Mouth', value: '5.5 cm' },
  { label: 'Capacity', value: '750 ml' },
]

function Callout({ item, side }: { item: (typeof CALLOUTS)[number]; side: 'left' | 'right' }) {
  return (
    <article
      data-callout
      className={cn(
        'relative w-full max-w-none rounded-2xl border-2 border-ink bg-white/60 p-4 shadow-[3px_3px_0_0_var(--color-ink)] backdrop-blur-[2px] sm:p-5 lg:max-w-[19rem]',
        side === 'left' ? 'lg:mr-4' : 'lg:ml-4',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-9 hidden h-0 w-8 border-t-2 border-dashed border-ink/25 lg:block',
          side === 'left' ? '-right-8' : '-left-8',
        )}
      />
      <div className="flex items-center gap-2.5">
        <span className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-butter font-display text-[0.6rem] font-extrabold">
          {item.tag}
        </span>
        <h3 className="font-display text-[1.05rem] leading-tight font-bold">{item.title}</h3>
      </div>
      <p className="mt-2 text-[0.8rem] leading-relaxed text-ink/65 sm:text-[0.82rem]">
        {item.copy}
      </p>
    </article>
  )
}

export function Anatomy() {
  const { variantKey } = useShop()
  const variant = getVariant(variantKey)
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const stage = stageRef.current
        const pin = pinRef.current
        if (!stage || !pin) return

        const q = gsap.utils.selector(stage)
        const callouts = gsap.utils.toArray<HTMLElement>('[data-callout]', stage)
        const hint = q('[data-anatomy-hint]')
        const glow = q('[data-anatomy-glow]')

        gsap.set(callouts, { autoAlpha: 0, y: 26 })

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: '+=150%',
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        timeline
          .to(q('[data-part="cap"]'), { y: -96, rotation: 8, duration: 1, ease: 'power2.inOut' }, 0)
          .to(q('[data-part="shadow"]'), { scaleX: 1.12, opacity: 0.1, duration: 1 }, 0)
          .to(
            q('[data-part="label"]'),
            { x: 40, rotation: 4, duration: 1, ease: 'power2.inOut' },
            0.16,
          )
          .to(
            q('[data-part="body"]'),
            { x: -42, rotation: -2.4, duration: 1.1, ease: 'power2.inOut' },
            0.28,
          )
          .to(q('[data-part="base"]'), { y: 46, duration: 1, ease: 'power2.inOut' }, 0.34)
          .to(hint, { autoAlpha: 0, y: -10, duration: 0.35 }, 0.12)
          .to(glow, { scale: 1.12, opacity: 0.8, duration: 1.6 }, 0.5)
          .fromTo(
            q('[data-part="core"]'),
            { autoAlpha: 0, scale: 0.94 },
            { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'power2.out' },
            0.8,
          )
          .to(callouts[0], { autoAlpha: 1, y: 0, duration: 0.4 }, 0.36)
          .to(callouts[2], { autoAlpha: 1, y: 0, duration: 0.4 }, 0.62)
          .to(callouts[1], { autoAlpha: 1, y: 0, duration: 0.4 }, 0.9)
          .to(callouts[3], { autoAlpha: 1, y: 0, duration: 0.4 }, 1.18)
          .to({}, { duration: 0.5 })
      })

      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section id="bottle" ref={sectionRef} aria-labelledby="bottle-heading" className="bg-cream">
      <div
        ref={pinRef}
        className="container-hapi flex min-h-[100svh] flex-col justify-center py-16 lg:pt-24 lg:pb-8"
      >
        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <Eyebrow>Anatomy of happy</Eyebrow>
            <SplitHeading
              text="Small bottle. Big thinking."
              level={2}
              className="mt-4 max-w-xl text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[0.95] font-extrabold"
            />
          </div>
          <p className="max-w-sm text-[0.92rem] leading-relaxed text-ink/60 lg:justify-self-end lg:pb-2">
            Every millimetre earns its place. Take it apart and the dull engineering turns out to be
            the good bit.
          </p>
        </div>

        <div
          ref={stageRef}
          className="relative mt-8 grid gap-6 lg:mt-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-0"
        >
          <div className="order-2 grid gap-4 sm:grid-cols-2 lg:order-1 lg:grid-cols-1 lg:justify-items-end">
            <Callout item={CALLOUTS[0]} side="left" />
            <Callout item={CALLOUTS[2]} side="left" />
          </div>

          <div className="order-1 relative mx-auto flex h-[clamp(330px,50vh,470px)] w-fit items-center justify-center lg:order-2 lg:h-[clamp(330px,52vh,500px)] lg:w-[clamp(240px,21vw,300px)]">
            <div
              aria-hidden="true"
              data-anatomy-glow
              className="absolute top-1/2 left-1/2 size-[min(76vw,360px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_50%_45%,#DFF6EF_0%,#C6EEE4_55%,rgba(198,238,228,0)_72%)] opacity-55"
            />
            <Bottle variant={variant} className="relative h-full" />

            <span
              data-anatomy-hint
              className="absolute -bottom-2 left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-full border-2 border-ink/15 bg-cream px-3.5 py-1.5 text-[0.6rem] font-bold tracking-[0.2em] whitespace-nowrap text-ink/45 uppercase lg:flex"
            >
              Scroll to take it apart
            </span>
          </div>

          <div className="order-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:justify-items-start">
            <Callout item={CALLOUTS[1]} side="right" />
            <Callout item={CALLOUTS[3]} side="right" />
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t-2 border-ink/10 pt-5 sm:grid-cols-4">
          {SPECS.map((spec) => (
            <div key={spec.label}>
              <dt className="font-display text-[0.58rem] font-bold tracking-[0.2em] text-ink/40 uppercase">
                {spec.label}
              </dt>
              <dd className="mt-0.5 font-display text-lg font-bold tracking-tight">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
