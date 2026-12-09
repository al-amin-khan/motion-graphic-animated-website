import { Component, Suspense, useEffect, type ReactNode } from 'react'
import { ScrollTrigger } from '../../lib/gsap'

class SectionBoundary extends Component<
  { minHeight: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <div
          style={{ minHeight: this.props.minHeight }}
          className="grid place-items-center px-5 text-center text-[0.8rem] text-ink/45"
        >
          This section couldn’t load. The rest of the page is still here.
        </div>
      )
    }
    return this.props.children
  }
}

function MountRefresh({ children }: { children: ReactNode }) {
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [])

  return <>{children}</>
}

/**
 * Reserves space for a lazily loaded section, then refreshes ScrollTrigger once
 * the real layout has mounted so pinned sequences keep their measurements.
 */
export function LazySection({ children, minHeight }: { children: ReactNode; minHeight: string }) {
  return (
    <SectionBoundary minHeight={minHeight}>
      <Suspense fallback={<div style={{ minHeight }} aria-hidden="true" />}>
        <MountRefresh>{children}</MountRefresh>
      </Suspense>
    </SectionBoundary>
  )
}
