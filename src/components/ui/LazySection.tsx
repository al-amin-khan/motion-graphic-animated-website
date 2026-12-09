import { Suspense, useEffect, type ReactNode } from 'react'
import { ScrollTrigger } from '../../lib/gsap'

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
    <Suspense fallback={<div style={{ minHeight }} aria-hidden="true" />}>
      <MountRefresh>{children}</MountRefresh>
    </Suspense>
  )
}
