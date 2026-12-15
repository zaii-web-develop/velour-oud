import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import gsap from 'gsap'

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  strength?: number
}

export function MagneticButton({
  children,
  strength = 0.2,
  className = '',
  ...props
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    const el = btnRef.current
    if (!el) return

    const isFine = window.matchMedia('(pointer: fine)').matches
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (!isFine || prefersReduced) return

    // Heavy luxury silk-weight settle (zero elastic/bouncy springs)
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power4.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power4.out' })

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength
      xTo(dx)
      yTo(dy)
    }

    const onLeave = () => {
      xTo(0)
      yTo(0)
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)

    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [strength])

  return (
    <button ref={btnRef} className={className} {...props}>
      {children}
    </button>
  )
}
