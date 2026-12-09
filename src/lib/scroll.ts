import type Lenis from 'lenis'

let lenis: Lenis | null = null

export function registerLenis(instance: Lenis | null) {
  lenis = instance
}

let pendingFaqId: string | null = null

/** Smooth-scroll to a section, accounting for the fixed header. */
export function scrollToId(id: string, attempt = 0) {
  const el = document.getElementById(id)
  if (!el) {
    // A lazy section may still be loading. Retry briefly instead of losing the click.
    if (attempt < 30) requestAnimationFrame(() => scrollToId(id, attempt + 1))
    return
  }

  if (lenis) {
    lenis.scrollTo(el, { offset: -84, duration: 1.15 })
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY - 84
    window.scrollTo({ top, behavior: 'smooth' })
  }
}

/** Remember an FAQ request so a lazily mounted Faq can honour it. */
export function consumePendingFaq() {
  const id = pendingFaqId
  pendingFaqId = null
  return id
}

/** Ask the FAQ section to open a specific answer, then scroll it into view. */
export function scrollToFaq(id: string) {
  pendingFaqId = id
  window.dispatchEvent(new CustomEvent('hapi:faq', { detail: { id } }))
  scrollToId(document.getElementById(`faq-${id}`) ? `faq-${id}` : 'faq')
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { duration: 1.2 })
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}

/** Used by the mobile menu and the intro so the page behind can't move. */
export function setScrollLocked(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
    return
  }

  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
