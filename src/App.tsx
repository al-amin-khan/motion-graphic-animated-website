import { lazy, useEffect } from 'react'
import Lenis from 'lenis'
import { CartDrawer } from './components/shop/CartDrawer'
import { CheckoutNotice } from './components/layout/CheckoutNotice'
import { LazySection } from './components/ui/LazySection'
import { Footer } from './components/layout/Footer'
import { Nav } from './components/layout/Nav'
import { Preloader } from './components/layout/Preloader'
import { ShopProvider } from './context/shop'
import { gsap, ScrollTrigger } from './lib/gsap'
import { registerLenis } from './lib/scroll'
import { Anatomy } from './sections/Anatomy'
import { Buy } from './sections/Buy'
import { Colors } from './sections/Colors'
import { Features } from './sections/Features'
import { Hero } from './sections/Hero'
import { Story } from './sections/Story'
import { TickerStrip } from './sections/TickerStrip'

const DayInLife = lazy(() =>
  import('./sections/DayInLife').then((module) => ({ default: module.DayInLife })),
)
const Reviews = lazy(() =>
  import('./sections/Reviews').then((module) => ({ default: module.Reviews })),
)
const Faq = lazy(() => import('./sections/Faq').then((module) => ({ default: module.Faq })))

function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
    })
    registerLenis(lenis)

    const update = (time: number) => lenis.raf(time * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(update)
      lenis.destroy()
      registerLenis(null)
    }
  }, [])
}

function useRefreshTriggers() {
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()

    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => undefined)
    }

    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])
}

export default function App() {
  useSmoothScroll()
  useRefreshTriggers()

  return (
    <ShopProvider>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[130] -translate-y-24 rounded-full border-2 border-ink bg-butter px-5 py-3 font-display text-sm font-bold transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <div className="grain-overlay" aria-hidden="true" />
      <Preloader />
      <Nav />
      <CartDrawer />
      <CheckoutNotice />

      <main id="main">
        <Hero />
        <TickerStrip />
        <Anatomy />
        <Features />
        <Story />
        <Colors />
        <LazySection minHeight="100svh">
          <DayInLife />
        </LazySection>
        <LazySection minHeight="38rem">
          <Reviews />
        </LazySection>
        <LazySection minHeight="32rem">
          <Faq />
        </LazySection>
        <Buy />
      </main>

      <Footer />
    </ShopProvider>
  )
}
