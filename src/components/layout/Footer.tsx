import { useState, type FormEvent } from 'react'
import { FOOTER_LINKS, SECTION_COPY } from '../../data/site'
import { scrollToFaq, scrollToId, scrollToTop } from '../../lib/scroll'
import { Logo } from '../brand/Logo'
import { Button } from '../ui/Button'
import { Eyebrow } from '../ui/Eyebrow'
import { Icon } from '../ui/Icons'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const COPYRIGHT_YEAR = new Date().getFullYear()

type FormStatus = 'idle' | 'error' | 'success'

export function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<FormStatus>('idle')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus('error')
      return
    }
    setStatus('success')
    setEmail('')
  }

  return (
    <footer className="relative overflow-hidden bg-ink text-cream">
      <div className="container-hapi pt-20 pb-10 md:pt-24">
        <div className="grid gap-14 md:grid-cols-[1.25fr_1fr]">
          <div>
            <Eyebrow className="border-cream/20 bg-cream/10 text-cream/70" dotClassName="bg-butter">
              {SECTION_COPY.footer.eyebrow}
            </Eyebrow>
            <h2 className="mt-5 max-w-md text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.02] text-cream">
              {SECTION_COPY.footer.heading}
            </h2>
            <span className="mt-3 inline-flex rounded-full border-2 border-cream/25 px-3 py-1 font-display text-[0.58rem] font-bold tracking-[0.18em] text-cream/55 uppercase">
              Demo form
            </span>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">
              {SECTION_COPY.footer.intro}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-7 max-w-md">
              <label
                htmlFor="newsletter-email"
                className="mb-2 block font-display text-[0.65rem] font-bold tracking-[0.22em] text-cream/55 uppercase"
              >
                Your email
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="newsletter-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@somewhere.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (status !== 'idle') setStatus('idle')
                  }}
                  aria-invalid={status === 'error'}
                  aria-describedby="newsletter-note"
                  className="w-full min-w-0 rounded-full border-2 border-cream/25 bg-cream/10 px-5 py-3 text-sm font-medium text-cream placeholder:text-cream/30 focus:border-cream focus:outline-none focus-visible:outline-butter"
                />
                <Button type="submit" variant="butter" size="md" className="shrink-0">
                  Sign me up
                </Button>
              </div>
              <p
                id="newsletter-note"
                role={status === 'error' ? 'alert' : 'status'}
                className={
                  status === 'error'
                    ? 'mt-2.5 text-xs font-semibold text-peach-300'
                    : 'mt-2.5 text-xs text-cream/40'
                }
              >
                {status === 'error' && 'That email looks a little off. One more try?'}
                {status === 'success' && 'Demo only — no email was sent and nothing was stored.'}
                {status === 'idle' && 'No spam. No daily drip. Promise.'}
              </p>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-10">
            <div>
              <h3 className="font-display text-[0.65rem] font-bold tracking-[0.22em] text-cream/45 uppercase">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5">
                {FOOTER_LINKS.map((link) => (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(event) => {
                        event.preventDefault()
                        scrollToId(link.id)
                      }}
                      className="text-sm font-medium text-cream/75 transition-colors hover:text-cream"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-[0.65rem] font-bold tracking-[0.22em] text-cream/45 uppercase">
                Good to know
              </h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href="#faq"
                    onClick={(event) => {
                      event.preventDefault()
                      scrollToId('faq')
                    }}
                    className="text-sm font-medium text-cream/75 transition-colors hover:text-cream"
                  >
                    Questions
                  </a>
                </li>
                <li>
                  <a
                    href="#faq-shipping"
                    onClick={(event) => {
                      event.preventDefault()
                      scrollToFaq('shipping')
                    }}
                    className="text-sm font-medium text-cream/75 transition-colors hover:text-cream"
                  >
                    Shipping &amp; returns
                  </a>
                </li>
                <li>
                  <a
                    href="#faq-warranty"
                    onClick={(event) => {
                      event.preventDefault()
                      scrollToFaq('warranty')
                    }}
                    className="text-sm font-medium text-cream/75 transition-colors hover:text-cream"
                  >
                    Lifetime warranty
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:hello@hapi.water"
                    className="text-sm font-medium text-cream/75 transition-colors hover:text-cream"
                  >
                    hello@hapi.water
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="mt-16 flex items-end gap-4 sm:mt-20">
          <span className="font-display text-[clamp(5rem,19vw,15rem)] leading-[0.7] font-extrabold tracking-[-0.09em] text-cream/[0.12] select-none">
            hapi
          </span>
          <span className="mb-[0.16em] size-4 shrink-0 rounded-full bg-peach-400/40 sm:size-6" />
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t-2 border-cream/10 pt-7 sm:flex-row sm:items-center">
          <Logo tone="light" className="scale-95 origin-left" />
          <p className="text-[0.72rem] text-cream/40">
            © {COPYRIGHT_YEAR} HAPI. Hydration with a grin. Lisbon &amp; everywhere.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-cream/25 px-3.5 py-1.5 text-[0.7rem] font-bold text-cream/70 transition-colors hover:border-cream/60 hover:text-cream"
          >
            Back to top
            <Icon name="arrow-up-right" className="size-3.5" />
          </button>
        </div>
      </div>
    </footer>
  )
}
