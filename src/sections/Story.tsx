import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { MiloPortrait } from '../components/brand/Milo'
import { Cloud } from '../components/ui/Decor'
import { Eyebrow } from '../components/ui/Eyebrow'
import { Reveal } from '../components/ui/motion-primitives'
import { SECTION_COPY } from '../data/site'

export function Story() {
  const frameRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  })
  const imageY = useTransform(scrollYProgress, [0, 1], ['-3%', '3%'])

  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="relative overflow-hidden bg-teal-800 py-20 text-cream md:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #FBF4E6 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />
      <Cloud className="absolute top-12 -right-10 w-56 text-cream/10 sm:w-80" />
      <Cloud className="absolute bottom-10 left-[-4rem] w-52 text-cream/[0.07] sm:w-72" />

      <div className="container-hapi relative">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Eyebrow
            className="border-cream/20 bg-cream/10 text-cream/70"
            dotClassName="bg-peach-300"
          >
            {SECTION_COPY.story.eyebrow}
          </Eyebrow>
          <p className="font-display text-[0.6rem] font-bold tracking-[0.22em] text-cream/35 uppercase">
            Est. 2023 · Lisbon
          </p>
        </div>

        <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div ref={frameRef} className="relative lg:col-span-7">
            <div className="overflow-hidden rounded-[2rem] border-2 border-cream/15 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]">
              <motion.div style={{ y: imageY }} className="scale-[1.07]">
                <MiloPortrait className="aspect-[4/5] sm:aspect-[16/10] lg:aspect-[4/3]" />
              </motion.div>
            </div>

            <div className="sticker-sm absolute top-4 left-4 rounded-full bg-cream px-3.5 py-1.5 text-[0.6rem] font-extrabold tracking-[0.12em] text-ink uppercase">
              Founder · Chief Happiness Officer
            </div>

            <div className="sticker-sm absolute -bottom-5 right-4 hidden rotate-2 rounded-2xl bg-butter px-4 py-3 text-ink sm:block">
              <p className="font-display text-[0.8rem] leading-snug font-bold">
                “Hydration is a personality trait.”
              </p>
            </div>
          </div>

          <Reveal className="relative z-10 lg:col-span-5 lg:-ml-24" delay={0.1}>
            <div className="rounded-[1.9rem] border-2 border-ink bg-cream p-6 text-ink shadow-[10px_10px_0_0_rgba(0,0,0,0.22)] sm:p-8 lg:-rotate-1">
              <h2
                id="story-heading"
                className="font-display text-[clamp(2.2rem,4.2vw,3.3rem)] leading-[0.92] font-extrabold"
              >
                Hi, I’m Milo.
              </h2>
              <p className="mt-4 text-[0.92rem] leading-relaxed text-ink/70 sm:text-base">
                “I kept forgetting to drink water. Not because I was busy — because every bottle I
                owned was ugly, leaky, or both. So I made one I actually wanted to carry around.
                HAPI is that bottle.”
              </p>

              <div className="mt-6 flex items-end justify-between gap-4 border-t-2 border-ink/10 pt-5">
                <div>
                  <p className="-rotate-2 font-display text-2xl font-extrabold tracking-tight">
                    Milo
                  </p>
                  <p className="mt-0.5 text-[0.62rem] font-bold tracking-[0.16em] text-ink/45 uppercase">
                    Founder, HAPI
                  </p>
                </div>
                <ul className="space-y-1 text-right text-[0.68rem] font-medium text-ink/50">
                  <li>Lisbon, Portugal</li>
                  <li>4 bottles · 0 leaks</li>
                  <li>Still forgets sometimes</li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
