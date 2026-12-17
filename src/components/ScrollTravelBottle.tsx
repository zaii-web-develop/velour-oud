import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CATALOG } from '../data/catalog'

gsap.registerPlugin(ScrollTrigger)

const TRAVEL_BOTTLE_SRC = CATALOG['noir-oud'].bottleCutout

export function ScrollTravelBottle() {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const rigRef = useRef<HTMLDivElement | null>(null)
  const floatRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const stage = stageRef.current
    const rig = rigRef.current
    const floater = floatRef.current
    if (!stage || !rig || !floater) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (prefersReduced) return

    const mainEl = document.querySelector('main')
    const ch1 = document.getElementById('chapter-01')
    const ch2 = document.getElementById('chapter-02')
    const ch3 = document.getElementById('chapter-03')
    const ch4 = document.getElementById('chapter-04')
    if (!mainEl) return

    const isMobile = window.innerWidth < 768
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    const xScale = isMobile ? 0.52 : 1

    const ctx = gsap.context(() => {
      // Gentle continuous ambient levitation on the inner bottle wrapper
      gsap.to(floater, {
        y: isMobile ? -7 : -13,
        rotationZ: 1.5,
        duration: 3.1,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      })

      // Starting pose at scrollY = 0 (Hero right-diagonal float matching reference video 00:00)
      gsap.set(rig, {
        xPercent: -50,
        yPercent: -50,
        x: `${24 * xScale}vw`,
        y: isMobile ? '-14vh' : '-3vh',
        rotation: -12,
        scale: isMobile ? 0.72 : 1.0,
        opacity: 0.95,
        force3D: true,
      })

      // Measure proportional section scroll distances so every waypoint aligns with its exact chapter
      const h1 = Math.max(400, ch1?.offsetHeight ?? window.innerHeight * 3)
      const h2 = Math.max(400, ch2?.offsetHeight ?? window.innerHeight)
      const h3 = Math.max(400, ch3?.offsetHeight ?? window.innerHeight)
      const h4 = Math.max(400, ch4?.offsetHeight ?? window.innerHeight)

      // Single unified master ScrollTrigger timeline across <main> (zero tween conflicts, silky reverse scrub)
      const masterTl = gsap.timeline({
        defaults: { ease: 'power1.inOut' },
        scrollTrigger: {
          trigger: mainEl,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.05,
          invalidateOnRefresh: true,
        },
      })

      // 1. Chapter 01 (Hero start -> mid): Glides diagonally from Right -> Center-Left (video 00:00 -> 00:02)
      masterTl.to(rig, {
        x: `${-17 * xScale}vw`,
        y: isMobile ? '6vh' : '5vh',
        rotation: 8,
        scale: isMobile ? 0.8 : 1.08,
        opacity: 1,
        duration: h1 * 0.62,
      })

      // 2. Chapter 01 exit -> Chapter 02 entry (The Collection): Arcs gracefully to Upper-Right Crest
      masterTl.to(rig, {
        x: `${31 * xScale}vw`,
        y: isMobile ? '-25vh' : '-23vh',
        rotation: 13,
        scale: isMobile ? 0.52 : 0.64,
        opacity: isMobile ? 0.68 : 0.88,
        duration: h1 * 0.38,
      })

      // 3. Chapter 02 -> Chapter 03 handoff: Sweeps dead-center upright spotlight plunge (video 00:05 -> 00:06)
      masterTl.to(rig, {
        x: '0vw',
        y: '2vh',
        rotation: -3,
        scale: isMobile ? 0.78 : 1.12,
        opacity: 1,
        duration: h2 * 0.7,
      })

      // 4. Chapter 03 (Private Archive): Glides smoothly to Right Sentinel beside the orbital track (video 00:07 -> 00:08)
      masterTl.to(rig, {
        x: `${35 * xScale}vw`,
        y: isMobile ? '16vh' : '7vh',
        rotation: 10,
        scale: isMobile ? 0.54 : 0.78,
        opacity: isMobile ? 0.65 : 0.9,
        duration: h2 * 0.3 + h3 * 0.55,
      })

      // 5. Chapter 03 exit -> Chapter 04 (Reserve Collection): Sweeps across to Left Crest (video 00:09)
      masterTl.to(rig, {
        x: `${-33 * xScale}vw`,
        y: isMobile ? '-18vh' : '-9vh',
        rotation: -11,
        scale: isMobile ? 0.56 : 0.84,
        opacity: isMobile ? 0.62 : 0.9,
        duration: h3 * 0.45 + h4 * 0.35,
      })

      // 6. Chapter 04 -> Chapter 05 (ZAII WEB Footer): Centers gently and dissolves cleanly into the obsidian horizon
      masterTl.to(rig, {
        x: '0vw',
        y: '22vh',
        rotation: 0,
        scale: 0.52,
        opacity: 0,
        ease: 'power2.in',
        duration: h4 * 0.65,
      })
    }, stage)

    // Subtle damped 3D mouse parallax on desktop fine pointers only
    let onPointerMove: ((e: MouseEvent) => void) | null = null
    if (isFinePointer && !isMobile) {
      const quickX = gsap.quickTo(floater, 'x', {
        duration: 0.9,
        ease: 'power3.out',
      })
      const quickRotY = gsap.quickTo(floater, 'rotationY', {
        duration: 0.9,
        ease: 'power3.out',
      })

      onPointerMove = (e: MouseEvent) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2
        quickX(nx * 16)
        quickRotY(nx * 10)
      }
      window.addEventListener('mousemove', onPointerMove, { passive: true })
    }

    return () => {
      if (onPointerMove) {
        window.removeEventListener('mousemove', onPointerMove)
      }
      ctx.revert()
    }
  }, [])

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[32] overflow-hidden select-none"
      style={{ perspective: '1100px' }}
    >
      <div
        ref={rigRef}
        className="absolute top-1/2 left-1/2 will-change-transform"
      >
        <div
          ref={floatRef}
          className="relative flex items-center justify-center will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Midnight Gold Specular Aura Following the Bottle */}
          <div
            className="pointer-events-none absolute inset-0 -z-10 scale-125 rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(223, 185, 110, 0.24) 0%, rgba(142, 106, 52, 0.1) 46%, transparent 72%)',
            }}
          />

          {/* Flagship Traveling Perfume Flacon */}
          <img
            src={TRAVEL_BOTTLE_SRC}
            alt=""
            decoding="async"
            className="h-auto w-[150px] object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.78)] sm:w-[195px] md:w-[235px] lg:w-[270px]"
          />
        </div>
      </div>
    </div>
  )
}
