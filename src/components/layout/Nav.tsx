import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useShop } from '../../context/shop-context'
import { PRICE } from '../../data/site'
import { cn } from '../../lib/cn'
import { scrollToId, scrollToTop, setScrollLocked } from '../../lib/scroll'
import { Logo } from '../brand/Logo'
import { MiloSticker } from '../brand/Milo'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icons'

const LINKS = [
  { label: 'The bottle', id: 'bottle' },
  { label: 'Milo’s story', id: 'story' },
  { label: 'Colours', id: 'colors' },
  { label: 'Reviews', id: 'reviews' },
]

export function Nav() {
  const { cartCount } = useShop()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setScrollLocked(open)
    if (open) {
      const timer = window.setTimeout(() => closeRef.current?.focus(), 60)
      return () => {
        window.clearTimeout(timer)
        setScrollLocked(false)
      }
    }
    return () => setScrollLocked(false)
  }, [open])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const closeMenu = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  const navigate = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (open) {
      closeMenu()
      window.setTimeout(() => scrollToId(id), 80)
    } else {
      scrollToId(id)
    }
  }

  const onDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeMenu()
      return
    }
    if (event.key !== 'Tab') return

    const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    )
    if (!focusables || focusables.length === 0) return

    const first = focusables[0]
    const last = focusables[focusables.length - 1]

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-[80]">
      <div
        className={cn(
          'mx-auto flex items-center justify-between gap-3 px-4 transition-all duration-500 ease-out sm:px-6',
          scrolled
            ? 'mt-2.5 max-w-5xl rounded-full border-2 border-ink bg-cream/95 py-2 shadow-[3px_3px_0_0_var(--color-ink)] backdrop-blur-md'
            : 'max-w-[78rem] border-2 border-transparent py-3.5',
        )}
      >
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault()
            scrollToTop()
          }}
          className="shrink-0"
          aria-label="HAPI — back to top"
        >
          <span
            className={cn(
              'block origin-left transition-transform duration-500',
              scrolled && 'scale-90',
            )}
          >
            <Logo />
          </span>
        </a>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Primary">
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={navigate(link.id)}
              className="rounded-full px-3.5 py-2 text-[0.86rem] font-semibold text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#buy"
            onClick={navigate('buy')}
            className="relative grid size-10 place-items-center rounded-full border-2 border-ink bg-cream transition-transform hover:-translate-y-0.5"
            aria-label={`Shopping bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
          >
            <Icon name="bag" className="size-[1.15rem]" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                  className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full border-2 border-ink bg-peach-400 text-[0.6rem] font-extrabold text-ink"
                  aria-hidden="true"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </a>

          <Button size="sm" className="hidden sm:inline-flex" onClick={() => scrollToId('buy')}>
            Buy — ${PRICE}
          </Button>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            className="grid size-10 place-items-center rounded-full border-2 border-ink bg-cream md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label="Open menu"
          >
            <Icon name="menu" className="size-5" strokeWidth={2.4} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={dialogRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onKeyDown={onDialogKeyDown}
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[95] flex flex-col bg-mint-300 md:hidden"
          >
            <div className="flex items-center justify-between px-5 py-4">
              <Logo />
              <button
                ref={closeRef}
                type="button"
                onClick={closeMenu}
                className="grid size-11 place-items-center rounded-full border-2 border-ink bg-cream"
                aria-label="Close menu"
              >
                <Icon name="close" className="size-5" strokeWidth={2.4} />
              </button>
            </div>

            <nav className="flex flex-1 flex-col justify-center gap-0 px-6" aria-label="Mobile">
              {LINKS.map((link, index) => (
                <motion.a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={navigate(link.id)}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + index * 0.06, duration: 0.4 }}
                  className="flex items-baseline justify-between border-b-2 border-ink/10 py-3.5 font-display text-[2.1rem] leading-none font-bold tracking-tight text-ink"
                >
                  {link.label}
                  <span className="font-sans text-[0.6rem] font-bold tracking-[0.2em] text-ink/40">
                    0{index + 1}
                  </span>
                </motion.a>
              ))}
            </nav>

            <div className="px-6 pb-8">
              <Button
                variant="ink"
                size="lg"
                className="w-full"
                onClick={() => {
                  closeMenu()
                  window.setTimeout(() => scrollToId('buy'), 80)
                }}
              >
                Buy the bottle — ${PRICE}
              </Button>
              <div className="mt-6 flex items-center gap-3">
                <MiloSticker className="size-14" />
                <p className="text-[0.8rem] leading-snug font-semibold text-ink/80">
                  “Water first. Coffee second.”
                  <span className="block text-ink/45">— Milo, founder</span>
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
