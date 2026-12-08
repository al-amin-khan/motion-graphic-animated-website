import type Lenis from 'lenis'

let lenis: Lenis | null = null

export function registerLenis(instance: Lenis | null) {
  lenis = instance
}

/** Smooth-scroll to a section, accounting for the fixed header. */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return

  if (lenis) {
    lenis.scrollTo(el, { offset: -84, duration: 1.15 })
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY - 84
    window.scrollTo({ top, behavior: 'smooth' })
  }
}

/** Ask the FAQ section to open a specific answer, then scroll it into view. */
export function scrollToFaq(id: string) {
  window.dispatchEvent(new CustomEvent('hapi:faq', { detail: { id } }))
  scrollToId('faq')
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
