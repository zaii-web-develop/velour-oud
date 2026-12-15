import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { HERO_IMAGE } from '../data/catalog'

interface PreloaderProps {
  loadProgress: number
  ready: boolean
}

export function Preloader({ loadProgress, ready }: PreloaderProps) {
  const curtainRef = useRef<HTMLDivElement | null>(null)
  const [displayPct, setDisplayPct] = useState(0)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (prefersReduced) {
      setDismissed(true)
      return
    }

    const counter = { val: displayPct }
    const target = ready ? 100 : Math.min(96, Math.max(displayPct, loadProgress))

    const tween = gsap.to(counter, {
      val: target,
      duration: ready ? 0.55 : 0.4,
      ease: 'power2.out',
      onUpdate: () => {
        setDisplayPct(Math.round(counter.val))
      },
      onComplete: () => {
        if (ready && curtainRef.current) {
          gsap.to(curtainRef.current, {
            clipPath: 'inset(0% 0% 100% 0%)',
            duration: 0.95,
            delay: 0.14,
            ease: 'power4.inOut',
            onComplete: () => setDismissed(true),
          })
        }
      },
    })

    return () => {
      tween.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadProgress, ready])

  if (dismissed) return null

  const formatted = String(displayPct).padStart(2, '0')

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center gap-6 overflow-hidden bg-obsidian px-6"
    >
      <img
        src={HERO_IMAGE}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-20 blur-[2px]"
      />
      <div className="pointer-events-none absolute inset-0 bg-obsidian/75" />

      <div className="relative z-10 flex flex-col items-center gap-5 text-center">
        <span className="font-mono text-[11px] uppercase tracking-[0.32em] tabular-nums text-warm-ivory">
          DOWNLOADING THE FILM ·{' '}
          <span className="text-brushed-gold">{formatted}%</span>
        </span>

        <div className="h-px w-56 overflow-hidden bg-warm-ivory/15">
          <div
            className="h-full w-full origin-left bg-brushed-gold transition-transform duration-150"
            style={{ transform: `scaleX(${displayPct / 100})` }}
          />
        </div>

        <span className="micro-label !text-warm-ivory/45">
          A 3D FILM, RENDERED IN FULL QUALITY
        </span>
      </div>
    </div>
  )
}
