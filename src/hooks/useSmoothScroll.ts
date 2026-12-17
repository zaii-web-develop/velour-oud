import { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export function useSmoothScroll(enabled = true) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (!enabled) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const isFinePointer = window.matchMedia('(pointer: fine)').matches

    if (prefersReduced) {
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
      return
    }

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.3,
    })

    lenisRef.current = lenis

    // Subtle Lenis scroll-velocity image micro-skew & micro-scale (desktop fine pointer only)
    let velocityResetTimer = 0
    const applyVelocitySkew = (velocity: number) => {
      if (!isFinePointer) return
      const targets = document.querySelectorAll<HTMLElement>('.velocity-media')
      if (!targets.length) return
      const clampedSkew = Math.max(-1.6, Math.min(1.6, velocity * 0.045))
      const clampedScale = 1 + Math.min(0.025, Math.abs(velocity) * 0.00055)
      gsap.to(targets, {
        skewY: clampedSkew,
        scale: clampedScale,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      })

      if (velocityResetTimer) window.clearTimeout(velocityResetTimer)
      velocityResetTimer = window.setTimeout(() => {
        gsap.to(targets, {
          skewY: 0,
          scale: 1,
          duration: 0.85,
          ease: 'power4.out',
          overwrite: 'auto',
        })
      }, 90)
    }

    const onScroll = (e: { velocity?: number }) => {
      ScrollTrigger.update()
      if (typeof e.velocity === 'number') {
        applyVelocitySkew(e.velocity)
      }
    }

    lenis.on('scroll', onScroll)

    const update = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh()
    })

    return () => {
      if (velocityResetTimer) window.clearTimeout(velocityResetTimer)
      gsap.ticker.remove(update)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [enabled])

  const scrollToTarget = useCallback((selector: string) => {
    const targetEl = document.querySelector(selector) as HTMLElement | null
    if (!targetEl) return

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetEl, {
        offset: -24,
        duration: 1.45,
      })
    } else {
      targetEl.scrollIntoView({ behavior: 'auto' })
    }
  }, [])

  const scrollToY = useCallback((scrollY: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(scrollY, { duration: 1.3 })
    } else {
      window.scrollTo({ top: scrollY, behavior: 'auto' })
    }
  }, [])

  return { lenisRef, scrollToTarget, scrollToY }
}
