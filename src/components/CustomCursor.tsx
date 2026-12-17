import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null)
  const dotRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (!isFinePointer || prefersReduced) return

    const ring = ringRef.current
    const dot = dotRef.current
    if (!ring || !dot) return

    gsap.set([ring, dot], { xPercent: -50, yPercent: -50, opacity: 0 })

    const xRing = gsap.quickTo(ring, 'x', { duration: 0.42, ease: 'power3.out' })
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.42, ease: 'power3.out' })
    const xDot = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' })
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' })

    let visible = false

    const onMove = (e: PointerEvent) => {
      if (!visible) {
        visible = true
        gsap.to([ring, dot], { opacity: 1, duration: 0.3 })
      }
      xRing(e.clientX)
      yRing(e.clientY)
      xDot(e.clientX)
      yDot(e.clientY)
    }

    const onLeave = () => {
      visible = false
      gsap.to([ring, dot], { opacity: 0, duration: 0.25 })
    }

    const onOver = (e: Event) => {
      const target = e.target as HTMLElement | null
      if (target?.closest('a, button, input, [role="tab"]')) {
        gsap.to(ring, {
          scale: 1.75,
          borderColor: 'rgba(223, 185, 110, 0.88)',
          duration: 0.3,
          ease: 'power3.out',
        })
        gsap.to(dot, { scale: 0.5, duration: 0.2 })
      }
    }

    const onOut = (e: Event) => {
      const target = e.target as HTMLElement | null
      if (target?.closest('a, button, input, [role="tab"]')) {
        gsap.to(ring, {
          scale: 1,
          borderColor: 'rgba(212, 174, 98, 0.42)',
          duration: 0.3,
          ease: 'power3.out',
        })
        gsap.to(dot, { scale: 1, duration: 0.2 })
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerover', onOver)
    document.addEventListener('pointerout', onOut)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerout', onOut)
    }
  }, [])

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[80] hidden h-9 w-9 rounded-full border border-brushed-gold/40 opacity-0 md:block"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[80] hidden h-1.5 w-1.5 rounded-full bg-brushed-gold opacity-0 md:block"
      />
    </>
  )
}
