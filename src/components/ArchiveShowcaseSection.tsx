import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type TouchEvent,
} from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  CATALOG,
  formatLkr,
  type FlaconSize,
  type ScentId,
} from '../data/catalog'
import { MagneticButton } from './MagneticButton'

gsap.registerPlugin(ScrollTrigger)

const AUTO_SLIDE_MS = 5000

interface ArchiveVariant {
  id: ScentId
  index: string
  batch: string
  titleLines: [string, string]
  plainTitle: string
  desc: string
  top: string
  heart: string
  base: string
  intensity: number
  longevity: string
  img: string
  imageFilter?: string
  featherEdges?: boolean
  rings: [string, string, string, string]
  accentGlow: string
  desktopOffsetX: number
  tiltDeg: number
}

const ARCHIVE_VARIANTS: ArchiveVariant[] = [
  {
    id: 'noir-oud',
    index: '01',
    batch: 'EXTRAIT DE PARFUM  ·  BATCH N° 018',
    titleLines: ['NOIR', 'OUD'],
    plainTitle: 'NOIR OUD',
    desc: 'Midnight agarwood steeped in Persian saffron threads and charred birch resin.',
    top: 'Saffron',
    heart: 'Black Oud',
    base: 'Smoked Birch',
    intensity: 5,
    longevity: 'LONGEVITY · 14+ HRS',
    img: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    rings: ['#3B2D16', '#251C0E', '#141009', '#090909'],
    accentGlow: 'rgba(212, 174, 98, 0.2)',
    desktopOffsetX: -50,
    tiltDeg: -3,
  },
  {
    id: 'smoked-amber',
    index: '02',
    batch: 'EXTRAIT DE PARFUM  ·  BATCH N° 027',
    titleLines: ['SMOKED', 'AMBERGRIS'],
    plainTitle: 'SMOKED AMBERGRIS',
    desc: 'Mineral sea-aged ambergris cut through charred Atlas cedar and silver frankincense.',
    top: 'Bergamot',
    heart: 'Cold Incense',
    base: 'Black Ambergris',
    intensity: 4,
    longevity: 'LONGEVITY · 12+ HRS',
    img: '/assets/aistudio/35df865a-1ca7-433d-9493-0a699f7424bd_dbce7d57.webp',
    featherEdges: true,
    rings: ['#342A1B', '#211B11', '#13100B', '#090909'],
    accentGlow: 'rgba(246, 236, 215, 0.16)',
    desktopOffsetX: -18,
    tiltDeg: -1.5,
  },
  {
    id: 'crimson-damask',
    index: '03',
    batch: 'EXTRAIT DE PARFUM  ·  BATCH N° 042',
    titleLines: ['CRIMSON', 'DAMASK'],
    plainTitle: 'CRIMSON DAMASK',
    desc: 'Smoked Damask rose macerated in dark oud resin, black peppercorn, and warm velvet amber.',
    top: 'Black Pepper',
    heart: 'Smoked Damask Rose',
    base: 'Velvet Amber',
    intensity: 4,
    longevity: 'LONGEVITY · 12+ HRS',
    img: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    imageFilter:
      'sepia(0.32) saturate(1.42) hue-rotate(-34deg) contrast(1.05)',
    rings: ['#453118', '#2C1F0F', '#171109', '#090909'],
    accentGlow: 'rgba(223, 185, 110, 0.22)',
    desktopOffsetX: -4,
    tiltDeg: 0,
  },
  {
    id: 'saffron-eclipse',
    index: '04',
    batch: 'EAU DE PARFUM  ·  BATCH N° 054',
    titleLines: ['SAFFRON', 'OUD'],
    plainTitle: 'SAFFRON OUD',
    desc: 'Toasted Kashmiri saffron threads layered over smoked bronze agarwood and aged labdanum.',
    top: 'Cardamom',
    heart: 'Kashmir Saffron',
    base: 'Labdanum',
    intensity: 4,
    longevity: 'LONGEVITY · 14+ HRS',
    img: '/assets/aistudio/98c1eb1f-fe1a-4a04-8096-a54b38e18e85_2781c141.webp',
    featherEdges: true,
    rings: ['#523C1A', '#352611', '#1C150A', '#090909'],
    accentGlow: 'rgba(223, 185, 110, 0.25)',
    desktopOffsetX: -18,
    tiltDeg: 1.5,
  },
  {
    id: 'azure-oud',
    index: '05',
    batch: 'EXTRAIT DE PARFUM  ·  BATCH N° 068',
    titleLines: ['VELOUR', 'AZURE'],
    plainTitle: 'VELOUR AZURE',
    desc: 'Midnight Calabrian bergamot and crushed cobalt iris over marine ambergris and smoked oud.',
    top: 'Calabrian Bergamot',
    heart: 'Cobalt Iris',
    base: 'Marine Ambergris',
    intensity: 5,
    longevity: 'LONGEVITY · 14+ HRS',
    img: '/assets/aistudio/5_50fee9b5.png',
    rings: ['#2E261A', '#1D1811', '#110F0B', '#090909'],
    accentGlow: 'rgba(212, 174, 98, 0.18)',
    desktopOffsetX: -50,
    tiltDeg: 3,
  },
]

interface FlightBottle {
  key: number
  src: string
  filter?: string
  featherEdges?: boolean
  left: number
  top: number
  width: number
  height: number
  zIndex: number
}

interface ArchiveShowcaseSectionProps {
  onAcquire: (scentId: ScentId, size: FlaconSize, qty: number) => void
}

export function ArchiveShowcaseSection({
  onAcquire,
}: ArchiveShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const heroBottleRef = useRef<HTMLImageElement | null>(null)
  const parallaxWrapRef = useRef<HTMLDivElement | null>(null)
  const ringStageRef = useRef<HTMLDivElement | null>(null)
  const flightInRef = useRef<HTMLImageElement | null>(null)
  const flightOutRef = useRef<HTMLImageElement | null>(null)
  const thumbRefs = useRef<Array<HTMLImageElement | null>>([])
  const activeTlRef = useRef<gsap.core.Timeline | null>(null)
  const priceTweenRef = useRef<gsap.core.Tween | null>(null)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  // Default to Crimson Damask (03) matching the signature oxblood palette
  const [activeIdx, setActiveIdx] = useState(2)
  const [displayIdx, setDisplayIdx] = useState(2)
  const [heroIdx, setHeroIdx] = useState(2)
  const [activeVolume, setActiveVolume] = useState<FlaconSize>(100)
  const [qty, setQty] = useState(1)
  const [isInView, setIsInView] = useState(false)
  const [isTouching, setIsTouching] = useState(false)
  const [interactionTick, setInteractionTick] = useState(0)
  const [justAdded, setJustAdded] = useState(false)

  // In-stage FLIP flight overlay state (zero DOM cloning outside section)
  const [flightData, setFlightData] = useState<{
    inBottle: FlightBottle
    outBottle: FlightBottle
    dxIn: number
    dyIn: number
    scaleIn: number
    inTilt: number
    dxOut: number
    dyOut: number
    scaleOut: number
    outTilt: number
    targetIdx: number
    prevIdx: number
  } | null>(null)
  const [hiddenIndices, setHiddenIndices] = useState<{
    hero: boolean
    thumbs: number[]
  }>({ hero: false, thumbs: [] })

  const activeVariant = ARCHIVE_VARIANTS[activeIdx]
  const displayVariant = ARCHIVE_VARIANTS[displayIdx]
  const heroVariant = ARCHIVE_VARIANTS[heroIdx]
  const displayFragrance = CATALOG[displayVariant.id]

  const targetPrice = displayFragrance.prices[activeVolume]
  const [animatedPrice, setAnimatedPrice] = useState<number>(targetPrice)
  const priceTrackerRef = useRef({ val: targetPrice })

  // Smooth rolling tabular price transition
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    priceTweenRef.current?.kill()
    priceTweenRef.current = gsap.to(priceTrackerRef.current, {
      val: targetPrice,
      duration: prefersReduced ? 0.01 : 0.45,
      ease: 'power3.out',
      onUpdate: () => {
        setAnimatedPrice(Math.round(priceTrackerRef.current.val))
      },
    })
    return () => {
      priceTweenRef.current?.kill()
    }
  }, [targetPrice])

  // Run GPU FLIP flight whenever flightData mounts
  useEffect(() => {
    if (!flightData) return
    const flyInEl = flightInRef.current
    const flyOutEl = flightOutRef.current
    if (!flyInEl || !flyOutEl) return

    activeTlRef.current?.kill()

    const tl = gsap.timeline({
      onComplete: () => {
        setHeroIdx(flightData.targetIdx)
        setHiddenIndices({ hero: false, thumbs: [] })
        setFlightData(null)
      },
    })
    activeTlRef.current = tl

    // Smooth curved-feel arc lift + scale + rotation settle
    tl.fromTo(
      flyInEl,
      {
        x: 0,
        y: 0,
        scale: 1,
        rotation: flightData.inTilt,
        opacity: 0.92,
      },
      {
        x: flightData.dxIn,
        y: flightData.dyIn,
        scale: flightData.scaleIn,
        rotation: 0,
        opacity: 1,
        duration: 0.84,
        ease: 'expo.inOut',
      },
      0
    )

    tl.fromTo(
      flyOutEl,
      {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        opacity: 1,
      },
      {
        x: flightData.dxOut,
        y: flightData.dyOut,
        scale: flightData.scaleOut,
        rotation: flightData.outTilt,
        opacity: 0.9,
        duration: 0.84,
        ease: 'expo.inOut',
      },
      0
    )

    return () => {
      tl.kill()
    }
  }, [flightData])

  const switchFragrance = useCallback(
    (nextIdx: number) => {
      const normalized =
        ((nextIdx % ARCHIVE_VARIANTS.length) + ARCHIVE_VARIANTS.length) %
        ARCHIVE_VARIANTS.length
      if (normalized === activeIdx) return

      const prevIdx = activeIdx
      const nextVariant = ARCHIVE_VARIANTS[normalized]
      const prevVariant = ARCHIVE_VARIANTS[prevIdx]

      setActiveIdx(normalized)

      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      const sectionEl = sectionRef.current
      const heroEl = heroBottleRef.current
      const inThumbEl = thumbRefs.current[normalized]
      const outThumbEl = thumbRefs.current[prevIdx]

      if (
        prefersReduced ||
        !sectionEl ||
        !heroEl ||
        !inThumbEl ||
        !outThumbEl
      ) {
        setDisplayIdx(normalized)
        setHeroIdx(normalized)
        setHiddenIndices({ hero: false, thumbs: [] })
        setFlightData(null)
        return
      }

      // Kill any in-progress flight cleanly so rapid clicks feel liquid-smooth
      activeTlRef.current?.kill()

      const stageRect = sectionEl.getBoundingClientRect()
      const heroRect = heroEl.getBoundingClientRect()
      const inRect = inThumbEl.getBoundingClientRect()
      const outRect = outThumbEl.getBoundingClientRect()

      // 1. Staggered concentric ring wave ripple
      const rings = sectionEl.querySelectorAll('.archive-ring-band')
      if (rings.length) {
        gsap.fromTo(
          Array.from(rings).reverse(),
          { scale: 0.93 },
          {
            scale: 1,
            duration: 0.95,
            stagger: 0.055,
            ease: 'power4.out',
            overwrite: 'auto',
          }
        )
      }

      // 2. Masked editorial line reveal (slide up out -> swap copy -> glide up in)
      const revealEls = sectionEl.querySelectorAll('.archive-reveal-line')
      gsap.killTweensOf(revealEls)
      gsap.to(revealEls, {
        yPercent: -102,
        opacity: 0,
        duration: 0.24,
        stagger: 0.018,
        ease: 'power3.in',
        onComplete: () => {
          setDisplayIdx(normalized)
          requestAnimationFrame(() => {
            gsap.fromTo(
              revealEls,
              { yPercent: 102, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.56,
                stagger: 0.045,
                ease: 'power4.out',
                overwrite: 'auto',
              }
            )
          })
        },
      })

      // 3. Prepare simultaneous Small->Big & Big->Small FLIP rects relative to section
      if (inRect.height > 4 && heroRect.height > 4 && outRect.height > 4) {
        const dxIn =
          heroRect.left +
          heroRect.width / 2 -
          (inRect.left + inRect.width / 2)
        const dyIn =
          heroRect.top +
          heroRect.height / 2 -
          (inRect.top + inRect.height / 2)
        const scaleIn = heroRect.height / inRect.height

        const dxOut =
          outRect.left +
          outRect.width / 2 -
          (heroRect.left + heroRect.width / 2)
        const dyOut =
          outRect.top +
          outRect.height / 2 -
          (heroRect.top + heroRect.height / 2)
        const scaleOut = outRect.height / heroRect.height

        const stamp = Date.now()
        setHiddenIndices({ hero: true, thumbs: [normalized, prevIdx] })
        setFlightData({
          inBottle: {
            key: stamp,
            src: nextVariant.img,
            filter: nextVariant.imageFilter,
            featherEdges: nextVariant.featherEdges,
            left: inRect.left - stageRect.left,
            top: inRect.top - stageRect.top,
            width: inRect.width,
            height: inRect.height,
            zIndex: 40,
          },
          outBottle: {
            key: stamp + 1,
            src: prevVariant.img,
            filter: prevVariant.imageFilter,
            featherEdges: prevVariant.featherEdges,
            left: heroRect.left - stageRect.left,
            top: heroRect.top - stageRect.top,
            width: heroRect.width,
            height: heroRect.height,
            zIndex: 30,
          },
          dxIn,
          dyIn,
          scaleIn,
          inTilt: nextVariant.tiltDeg,
          dxOut,
          dyOut,
          scaleOut,
          outTilt: prevVariant.tiltDeg,
          targetIdx: normalized,
          prevIdx,
        })
      } else {
        setHeroIdx(normalized)
      }
    },
    [activeIdx]
  )

  // Viewport visibility + scoped keyboard arrow navigation
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const obs = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.15 }
    )
    obs.observe(el)

    return () => obs.disconnect()
  }, [])

  // Automatic 5-second showcase slide while section is in view
  useEffect(() => {
    if (!isInView || isTouching) return

    const timer = window.setTimeout(() => {
      switchFragrance(activeIdx + 1)
    }, AUTO_SLIDE_MS)

    return () => window.clearTimeout(timer)
  }, [activeIdx, interactionTick, isInView, isTouching, switchFragrance])

  useEffect(() => {
    if (!isInView) return
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault()
        switchFragrance(activeIdx + 1)
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault()
        switchFragrance(activeIdx - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isInView, activeIdx, switchFragrance])

  // Multi-plane damped mouse parallax & subtle 3D tilt (desktop fine pointer, paused off-screen)
  useEffect(() => {
    const sectionEl = sectionRef.current
    if (!sectionEl || !isInView) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (prefersReduced || !isFinePointer) return

    let targetX = 0
    let targetY = 0
    let currX = 0
    let currY = 0
    let rafId = 0
    let lastTime = performance.now()

    const onPointerMove = (e: MouseEvent) => {
      const rect = sectionEl.getBoundingClientRect()
      targetX = (e.clientX - rect.left) / rect.width - 0.5
      targetY = (e.clientY - rect.top) / rect.height - 0.5
    }

    const onPointerLeave = () => {
      targetX = 0
      targetY = 0
    }

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const factor = 1 - Math.exp(-dt * 5.2)
      currX += (targetX - currX) * factor
      currY += (targetY - currY) * factor

      if (parallaxWrapRef.current) {
        const tx = (currX * 22).toFixed(2)
        const ty = (currY * 14).toFixed(2)
        const ry = (currX * 6.5).toFixed(2)
        const rx = (-currY * 4.5).toFixed(2)
        parallaxWrapRef.current.style.transform = `perspective(1100px) translate3d(${tx}px, ${ty}px, 0) rotateY(${ry}deg) rotateX(${rx}deg)`
      }

      if (ringStageRef.current) {
        const rtx = (-currX * 18).toFixed(2)
        const rty = (-currY * 12).toFixed(2)
        ringStageRef.current.style.transform = `translate3d(${rtx}px, ${rty}px, 0)`
      }

      rafId = requestAnimationFrame(tick)
    }

    sectionEl.addEventListener('mousemove', onPointerMove, { passive: true })
    sectionEl.addEventListener('mouseleave', onPointerLeave)
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      sectionEl.removeEventListener('mousemove', onPointerMove)
      sectionEl.removeEventListener('mouseleave', onPointerLeave)
    }
  }, [isInView])

  // Scroll-triggered entrance choreography
  useEffect(() => {
    const sectionEl = sectionRef.current
    if (!sectionEl) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.from('.archive-reveal-line', {
        yPercent: 105,
        opacity: 0,
        duration: 0.9,
        stagger: 0.06,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 76%',
          once: true,
        },
      })

      gsap.from('.archive-slot-entry', {
        y: 16,
        opacity: 0,
        duration: 0.75,
        stagger: 0.06,
        ease: 'power4.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 82%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  // Touch swipe on bottle stage for mobile
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    setIsTouching(true)
    const t = e.touches[0]
    if (!t) return
    touchStartRef.current = { x: t.clientX, y: t.clientY }
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    setIsTouching(false)
    const start = touchStartRef.current
    touchStartRef.current = null
    const t = e.changedTouches[0]
    if (!start || !t) return
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      switchFragrance(dx < 0 ? activeIdx + 1 : activeIdx - 1)
    }
  }

  const handleAcquireClick = () => {
    setInteractionTick((n) => n + 1)
    onAcquire(activeVariant.id, activeVolume, qty)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1400)
  }

  const stageThemeVars = {
    '--archive-ring-1': activeVariant.rings[0],
    '--archive-ring-2': activeVariant.rings[1],
    '--archive-ring-3': activeVariant.rings[2],
    '--archive-ring-4': activeVariant.rings[3],
    '--archive-glow': activeVariant.accentGlow,
  } as CSSProperties

  return (
    <section
      ref={sectionRef}
      id="chapter-03"
      data-chapter-id="chapter-03"
      aria-label="Velour Oud Private Archive Showcase"
      style={stageThemeVars}
      className="hairline-t relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[var(--archive-ring-4)] pt-28 pb-16 md:py-0"
    >
      {/* 1. Dynamic Stepped Concentric Matte Radial Rings with Depth Parallax */}
      <div
        ref={ringStageRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-4%] z-0 select-none overflow-hidden will-change-transform"
      >
        <div className="archive-ring-band archive-ring-outer" />
        <div className="archive-ring-band archive-ring-mid-outer" />
        <div className="archive-ring-band archive-ring-mid-inner" />
        <div className="archive-ring-band archive-ring-inner" />
      </div>

      {/* 2. Left-Side Dark Tonal Vignette + Top/Bottom Obsidian Blends */}
      <div
        aria-hidden="true"
        className="archive-left-scrim pointer-events-none absolute inset-0 z-10 select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-obsidian to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-obsidian to-transparent"
      />

      {/* 2B. Midnight Gold Diagonal Ambient Corner Studio Blooms */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 select-none bg-[radial-gradient(ellipse_36%_34%_at_92%_6%,rgba(223,185,110,0.14)_0%,transparent_70%),radial-gradient(ellipse_34%_32%_at_6%_94%,rgba(142,106,52,0.12)_0%,transparent_70%)]"
      />

      {/* 3. Subtle Section Index */}
      <span className="pointer-events-none absolute top-20 left-5 z-30 select-none font-label text-[10px] uppercase tracking-[0.24em] text-[#BFAF92]/65 md:top-7 md:left-14">
        03 · Private Archive
      </span>
      <span className="pointer-events-none absolute top-20 right-5 z-30 select-none font-label text-[10px] uppercase tracking-[0.24em] tabular-nums text-[#BFAF92]/65 md:top-7 md:right-14">
        {activeVariant.index} / 05
      </span>

      {/* 4. GPU-Composited In-Stage FLIP Flight Layer */}
      {flightData && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
        >
          <img
            ref={flightOutRef}
            key={flightData.outBottle.key}
            src={flightData.outBottle.src}
            alt=""
            style={{
              left: `${flightData.outBottle.left}px`,
              top: `${flightData.outBottle.top}px`,
              width: `${flightData.outBottle.width}px`,
              height: `${flightData.outBottle.height}px`,
              zIndex: flightData.outBottle.zIndex,
              filter: flightData.outBottle.filter
                ? `${flightData.outBottle.filter} drop-shadow(0 32px 64px rgba(4, 2, 3, 0.9))`
                : 'drop-shadow(0 32px 64px rgba(4, 2, 3, 0.9))',
            }}
            className={`absolute object-contain will-change-transform ${
              flightData.outBottle.featherEdges ? 'flacon-edge-clean' : ''
            }`}
          />
          <img
            ref={flightInRef}
            key={flightData.inBottle.key}
            src={flightData.inBottle.src}
            alt=""
            style={{
              left: `${flightData.inBottle.left}px`,
              top: `${flightData.inBottle.top}px`,
              width: `${flightData.inBottle.width}px`,
              height: `${flightData.inBottle.height}px`,
              zIndex: flightData.inBottle.zIndex,
              filter: flightData.inBottle.filter
                ? `${flightData.inBottle.filter} drop-shadow(0 32px 64px rgba(4, 2, 3, 0.9))`
                : 'drop-shadow(0 32px 64px rgba(4, 2, 3, 0.9))',
            }}
            className={`absolute object-contain will-change-transform ${
              flightData.inBottle.featherEdges ? 'flacon-edge-clean' : ''
            }`}
          />
        </div>
      )}

      {/* 5. 3-Column Luxury Showcase Architecture */}
      <div className="relative z-20 mx-auto grid w-full max-w-[1480px] grid-cols-12 items-center gap-y-6 px-5 md:gap-y-10 md:px-14">
        {/* COLUMN 1: LEFT EDITORIAL & COMMERCE COLUMN */}
        <div className="order-2 col-span-12 z-30 flex w-full max-w-[430px] flex-col items-start md:order-1 md:col-span-5 lg:col-span-4">
          {/* Micro-eyebrow */}
          <div className="mb-3 overflow-hidden">
            <div className="archive-reveal-line font-label text-[10px] uppercase tracking-[0.24em] text-[#D4AE62]">
              {displayVariant.batch}
            </div>
          </div>

          {/* Oversized 2-Line Stacked Display Title */}
          <div className="mb-4 overflow-hidden">
            <h2 className="archive-reveal-line midnight-gold-text font-display text-[clamp(2.5rem,9vw,3.4rem)] leading-[0.9] font-normal uppercase tracking-[-0.025em] md:text-[clamp(3rem,5vw,5.1rem)]">
              {displayVariant.titleLines[0]}
              <br />
              {displayVariant.titleLines[1]}
            </h2>
          </div>

          {/* Price & 50 ML / 100 ML Volume Toggle Row */}
          <div className="mb-4 w-full overflow-hidden">
            <div className="archive-reveal-line flex flex-wrap items-center justify-between gap-3 md:flex-nowrap md:justify-start md:gap-6">
              <span className="font-display text-[26px] leading-none text-[#F5EEDB] tabular-nums sm:text-[28px]">
                {formatLkr(animatedPrice)}
              </span>
              <div
                className="flex items-center rounded-[1px] border border-[#D4AE62]/25"
                role="group"
                aria-label="Bottle volume"
              >
                {([50, 100] as FlaconSize[]).map((vol, i) => {
                  const selected = activeVolume === vol
                  return (
                    <div key={vol} className="flex items-center">
                      {i > 0 && (
                        <span
                          aria-hidden="true"
                          className="h-4 w-px bg-[#D4AE62]/25"
                        />
                      )}
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setActiveVolume(vol)
                          setInteractionTick((n) => n + 1)
                        }}
                        className={`min-h-[42px] cursor-pointer whitespace-nowrap px-3.5 py-1.5 font-label text-[10px] uppercase tracking-[0.22em] transition-colors duration-200 md:min-h-[34px] ${
                          selected
                            ? 'bg-[#D4AE62]/18 text-[#F6ECD7]'
                            : 'text-[#BFAF92] hover:text-[#F6ECD7]'
                        }`}
                      >
                        {vol} ML
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Crisp 2-line Fragrance Description */}
          <div className="mb-5 overflow-hidden">
            <p className="archive-reveal-line font-body text-[15px] leading-[1.6] text-[#BFAF92] text-pretty md:text-[17px]">
              {displayVariant.desc}
            </p>
          </div>

          {/* Olfactory Architecture Strip (3-Column 1px Hairline Grid) */}
          <div className="mb-5 w-full overflow-hidden border-y border-[#D4AE62]/18 py-3.5">
            <div className="archive-reveal-line grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1 border-r border-[#D4AE62]/18 pr-2">
                <span className="font-label text-[10px] uppercase tracking-[0.24em] text-[#D4AE62]">
                  TOP
                </span>
                <span className="font-body text-[14px] leading-snug text-[#F5EEDB]">
                  {displayVariant.top}
                </span>
              </div>
              <div className="flex flex-col gap-1 border-r border-[#D4AE62]/18 px-2">
                <span className="font-label text-[10px] uppercase tracking-[0.24em] text-[#D4AE62]">
                  HEART
                </span>
                <span className="font-body text-[14px] leading-snug text-[#F5EEDB]">
                  {displayVariant.heart}
                </span>
              </div>
              <div className="flex flex-col gap-1 pl-2">
                <span className="font-label text-[10px] uppercase tracking-[0.24em] text-[#D4AE62]">
                  BASE
                </span>
                <span className="font-body text-[14px] leading-snug text-[#F5EEDB]">
                  {displayVariant.base}
                </span>
              </div>
            </div>
          </div>

          {/* Action Row: Quantity Stepper + Magnetic ACQUIRE FRAGRANCE CTA */}
          <div className="flex w-full items-stretch gap-2.5 md:gap-3">
            <div className="flex min-w-[104px] items-center justify-between border-b border-[#D4AE62]/30 px-1.5 py-1.5 md:min-w-[122px] md:px-2.5 md:py-2.5">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => {
                  setQty((q) => Math.max(1, q - 1))
                  setInteractionTick((n) => n + 1)
                }}
                className="flex h-10 w-9 cursor-pointer items-center justify-center font-label text-xs text-[#BFAF92] transition-colors hover:text-[#F6ECD7] md:h-8 md:w-8"
              >
                −
              </button>
              <span className="font-label text-[11px] tracking-[0.24em] tabular-nums text-[#F5EEDB]">
                {String(qty).padStart(2, '0')}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => {
                  setQty((q) => Math.min(10, q + 1))
                  setInteractionTick((n) => n + 1)
                }}
                className="flex h-10 w-9 cursor-pointer items-center justify-center font-label text-xs text-[#BFAF92] transition-colors hover:text-[#F6ECD7] md:h-8 md:w-8"
              >
                +
              </button>
            </div>

            <MagneticButton
              type="button"
              strength={0.14}
              onClick={handleAcquireClick}
              className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center rounded-[1px] bg-gradient-to-r from-[#F6ECD7] via-[#DFB96E] to-[#B68C41] px-4 py-3.5 text-[#090909] shadow-[0_10px_32px_rgba(212,174,98,0.18)] transition-all duration-300 hover:brightness-105 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F6ECD7] md:min-h-0 md:px-6"
            >
              <span className="whitespace-nowrap font-label text-[10px] font-medium uppercase tracking-[0.2em] md:tracking-[0.24em]">
                {justAdded ? 'ADDED TO BAG' : 'ACQUIRE FRAGRANCE'}
              </span>
            </MagneticButton>
          </div>
        </div>

        {/* COLUMN 2: CENTER HERO STAGE (Bottle + Precision Halo + Reflection + Dust Motes) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => setIsTouching(false)}
          className="order-1 col-span-12 relative flex h-[310px] touch-pan-y items-center justify-center sm:h-[420px] md:order-2 md:col-span-5 md:h-[72svh] md:max-h-[680px] lg:col-span-5"
        >
          {/* Ambient Specular Radial Aura Halo behind Flacon */}
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(circle, var(--archive-glow) 0%, transparent 68%)',
            }}
            className="pointer-events-none absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl transition-all duration-700 md:h-[420px] md:w-[420px]"
          />

          {/* Subtle Rotating Architectural Meridian Ring (No Ghost Text) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 420"
            style={{
              transform: `translate(-50%, -50%) rotate(${activeIdx * 30}deg)`,
              transition: 'transform 1050ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="pointer-events-none absolute top-1/2 left-1/2 h-[290px] w-[290px] opacity-45 sm:h-[360px] sm:w-[360px] md:h-[430px] md:w-[430px]"
          >
            <circle
              cx="210"
              cy="210"
              r="196"
              fill="none"
              stroke="rgba(246, 236, 215, 0.14)"
              strokeWidth="0.75"
              strokeDasharray="4 10"
            />
            <circle
              cx="210"
              cy="210"
              r="154"
              fill="none"
              stroke="rgba(223, 185, 110, 0.32)"
              strokeWidth="0.75"
              strokeDasharray="64 32"
            />
          </svg>

          {/* Drifting Microscopic Ambient Dust Motes */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="archive-mote absolute top-[20%] left-[26%] h-1 w-1 rounded-full bg-[#F6ECD7]/40" />
            <span
              className="archive-mote absolute top-[36%] right-[22%] h-0.5 w-0.5 rounded-full bg-[#DFB96E]/60"
              style={{ animationDelay: '2.4s' }}
            />
            <span
              className="archive-mote absolute bottom-[26%] left-[32%] h-0.5 w-0.5 rounded-full bg-[#BFAF92]/40"
              style={{ animationDelay: '4.6s' }}
            />
            <span
              className="archive-mote absolute right-[28%] bottom-[20%] h-1 w-1 rounded-full bg-[#DFB96E]/45"
              style={{ animationDelay: '6.1s' }}
            />
          </div>

          {/* Grounded Specular Caustic Plinth Pool */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-1/2 h-9 w-44 -translate-x-1/2 rounded-full bg-[#DFB96E]/18 blur-xl md:bottom-5 md:w-56"
          />

          {/* 3D-Tilt Damped Parallax Hero Bottle Wrapper */}
          <div
            ref={parallaxWrapRef}
            className="relative flex h-full flex-col items-center justify-center will-change-transform"
          >
            <img
              ref={heroBottleRef}
              src={heroVariant.img}
              alt={`${heroVariant.plainTitle} luxury perfume bottle`}
              style={{
                opacity: hiddenIndices.hero ? 0 : 1,
                filter: heroVariant.imageFilter
                  ? `${heroVariant.imageFilter} drop-shadow(0 34px 68px rgba(0, 0, 0, 0.94))`
                  : 'drop-shadow(0 34px 68px rgba(0, 0, 0, 0.94))',
              }}
              className={`flacon-float-active h-[92%] w-auto select-none object-contain ${
                heroVariant.featherEdges ? 'flacon-edge-clean' : ''
              }`}
            />
          </div>
        </div>

        {/* COLUMN 3: RIGHT CURVED ARC VARIANT SELECTOR (Desktop) / 5-Slot Rail (Mobile) */}
        <div className="order-3 col-span-12 relative z-30 grid w-full grid-cols-5 items-end gap-1.5 md:col-span-2 md:flex md:w-auto md:flex-nowrap md:flex-col md:items-end md:gap-2.5 md:pr-2 lg:col-span-3">
          {/* Architectural 1px Curved Arc Rail (Desktop) */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-10 hidden h-[500px] w-[104px] -translate-y-1/2 opacity-40 md:block"
            viewBox="0 0 100 420"
            fill="none"
          >
            <path
              d="M 85 15 Q 25 210 85 405"
              stroke="#D4AE62"
              strokeWidth="0.9"
            />
          </svg>

          {ARCHIVE_VARIANTS.map((variant, idx) => {
            const isActive = idx === activeIdx
            const isHiddenDuringFlight = hiddenIndices.thumbs.includes(idx)
            const isThumbHidden = isActive || isHiddenDuringFlight
            const thumbFilter = variant.imageFilter
              ? `${variant.imageFilter} brightness(1.14) contrast(1.06) drop-shadow(0 14px 24px rgba(0, 0, 0, 0.92))`
              : 'brightness(1.18) contrast(1.08) drop-shadow(0 14px 24px rgba(0, 0, 0, 0.92))'

            return (
              <button
                key={variant.id}
                type="button"
                aria-label={`Select ${variant.plainTitle}`}
                aria-pressed={isActive}
                onClick={() => switchFragrance(idx)}
                style={
                  {
                    '--slot-x': `${variant.desktopOffsetX}px`,
                  } as CSSProperties
                }
                className={`archive-variant-slot archive-slot-entry group relative flex min-h-[44px] cursor-pointer flex-col items-center gap-1.5 transition-all duration-300 ease-out focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F6ECD7] md:flex-row md:gap-3 ${
                  isActive
                    ? 'opacity-100'
                    : 'opacity-90 hover:opacity-100'
                }`}
              >
                {/* Always-Visible Product Name (Desktop lg+) */}
                <span
                  className={`pointer-events-none hidden whitespace-nowrap font-label text-[10px] uppercase tracking-[0.22em] transition-colors duration-300 lg:block ${
                    isActive
                      ? 'text-[#F6ECD7]'
                      : 'text-[#BFAF92]/80 group-hover:text-[#F6ECD7]'
                  }`}
                >
                  {variant.plainTitle}
                </span>

                {/* Tabular Index */}
                <span
                  className={`font-label text-[10px] uppercase tracking-[0.24em] tabular-nums transition-colors duration-300 ${
                    isActive
                      ? 'text-[#DFB96E]'
                      : 'text-[#BFAF92] group-hover:text-[#F6ECD7]'
                  }`}
                >
                  {variant.index}
                </span>

                {/* Floating Bottle Slot (Hidden while on Center Stage; Returns on Switch) */}
                <div
                  style={
                    {
                      '--slot-rot': `${variant.tiltDeg}deg`,
                    } as CSSProperties
                  }
                  className="archive-slot-tilt relative flex w-full min-w-0 items-center justify-center p-0.5 transition-all duration-300 md:w-auto md:min-w-[84px] md:p-1"
                >
                  {/* Subtle Vacated Pedestal Indicator while Bottle is on Center Stage */}
                  {isActive && !isHiddenDuringFlight && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1"
                    >
                      <span className="h-3 w-px bg-gradient-to-b from-transparent via-[#DFB96E]/70 to-transparent md:h-4" />
                      <span className="font-label text-[7px] uppercase tracking-[0.16em] text-[#DFB96E] md:text-[8px] md:tracking-[0.26em]">
                        ON STAGE
                      </span>
                      <span className="h-px w-6 bg-gradient-to-r from-transparent via-[#DFB96E]/60 to-transparent md:w-8" />
                    </div>
                  )}

                  <img
                    ref={(node) => {
                      thumbRefs.current[idx] = node
                    }}
                    src={variant.img}
                    alt={`${variant.plainTitle} bottle`}
                    aria-hidden={isThumbHidden}
                    style={{
                      opacity: isThumbHidden ? 0 : 1,
                      filter: `${thumbFilter} drop-shadow(0 0 12px rgba(246, 236, 215, 0.14))`,
                    }}
                    className={`h-14 w-auto select-none object-contain transition-transform duration-300 sm:h-20 md:h-24 ${
                      isThumbHidden ? 'pointer-events-none' : 'group-hover:scale-105'
                    } ${variant.featherEdges ? 'flacon-edge-clean' : ''}`}
                  />
                </div>

                {/* Compact Label on Mobile / Tablet (< lg) */}
                <span
                  className={`max-w-full truncate font-label text-[8px] uppercase tracking-[0.08em] sm:text-[9px] sm:tracking-[0.18em] lg:hidden ${
                    isActive ? 'text-[#DFB96E]' : 'text-[#BFAF92]/80'
                  }`}
                >
                  {variant.titleLines[0]}
                </span>

                {/* Architectural Diamond Active Indicator (Desktop) */}
                <span
                  aria-hidden="true"
                  className={`hidden h-[8px] w-[8px] rotate-45 border transition-all duration-300 md:block ${
                    isActive
                      ? 'scale-125 border-[#DFB96E] bg-[#DFB96E] shadow-[0_0_12px_rgba(223,185,110,0.65)]'
                      : 'border-[#BFAF92]/70 bg-transparent group-hover:border-[#F6ECD7]'
                  }`}
                />
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
