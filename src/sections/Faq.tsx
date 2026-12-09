import { useEffect, useState } from 'react'
import { Accordion } from '../components/ui/Accordion'
import { Eyebrow } from '../components/ui/Eyebrow'
import { Reveal, SplitHeading } from '../components/ui/motion-primitives'
import { FAQS, SECTION_COPY } from '../data/site'
import { consumePendingFaq, scrollToId } from '../lib/scroll'

export function Faq() {
  const [openIndex, setOpenIndex] = useState(0)

  useEffect(() => {
    const apply = (id: string) => {
      const index = FAQS.findIndex((faq) => faq.id === id)
      if (index < 0) return
      setOpenIndex(index)
      requestAnimationFrame(() => scrollToId(`faq-${id}`))
    }

    const pending = consumePendingFaq()
    if (pending) apply(pending)

    const onRequested = (event: Event) => {
      apply((event as CustomEvent<{ id: string }>).detail.id)
    }
    window.addEventListener('hapi:faq', onRequested)
    return () => window.removeEventListener('hapi:faq', onRequested)
  }, [])

  return (
    <section id="faq" aria-labelledby="faq-heading" className="bg-cream pb-20 md:pb-28">
      <div className="container-hapi grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow dotClassName="bg-peach-500">{SECTION_COPY.faq.eyebrow}</Eyebrow>
          <SplitHeading
            id="faq-heading"
            text={SECTION_COPY.faq.heading}
            level={2}
            className="mt-5 max-w-sm text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[0.98] font-extrabold"
          />
          <p className="mt-4 max-w-xs text-[0.9rem] leading-relaxed text-ink/60">
            Still curious? Email{' '}
            <a
              href="mailto:hello@hapi.water"
              className="ink-link font-semibold text-ink underline decoration-peach-400 decoration-2"
            >
              hello@hapi.water
            </a>{' '}
            and a human — probably Milo — replies within a day.
          </p>
        </div>

        <Reveal>
          <Accordion items={FAQS} openIndex={openIndex} onOpenChange={setOpenIndex} />
        </Reveal>
      </div>
    </section>
  )
}
