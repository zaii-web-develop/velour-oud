import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from 'react'
import gsap from 'gsap'
import { formatLkr, type FlaconSize, type ScentId } from '../data/catalog'

const AUTO_SLIDE_MS = 5000

interface ReserveScent {
  id: string
  catalogId: ScentId
  index: string
  name: string
  desc: string
  img: string
  imageFilter?: string
  featherEdges?: boolean
  top: string
  heart: string
  base: string
  topShort: string
  heartShort: string
  baseShort: string
  price50: number
  price100: number
  longevity: string
  longevityPct: string
  sillage: string
  sillagePct: string
  archColor: string
  auraColor: string
  curveOffset: string
}

const RESERVE_SCENTS: ReserveScent[] = [
  {
    id: 'velour-azure',
    catalogId: 'azure-oud',
    index: '01 / 06 · EXTRAIT DE PARFUM',
    name: 'VELOUR AZURE',
    desc: 'Midnight Calabrian bergamot and crushed cobalt iris over marine ambergris and smoked oud.',
    img: '/assets/aistudio/5_50fee9b5.png',
    top: 'Calabrian Bergamot, Sea Mist',
    heart: 'Cobalt Iris, Smoked Agarwood',
    base: 'Marine Ambergris, Charred Birch',
    topShort: 'CALABRIAN BERGAMOT',
    heartShort: 'COBALT IRIS',
    baseShort: 'MARINE AMBERGRIS',
    price50: 26500,
    price100: 41500,
    longevity: '14 HRS',
    longevityPct: '90%',
    sillage: 'RADIANT',
    sillagePct: '86%',
    archColor: '#2A2010',
    auraColor: 'rgba(142, 106, 52, 0.3)',
    curveOffset: '2%',
  },
  {
    id: 'saffron-oud',
    catalogId: 'saffron-eclipse',
    index: '02 / 06 · EAU DE PARFUM',
    name: 'SAFFRON OUD',
    desc: 'Toasted Kashmiri saffron threads steeped in smoked bronze agarwood and dark amber.',
    img: '/assets/aistudio/98c1eb1f-fe1a-4a04-8096-a54b38e18e85_2781c141.webp',
    featherEdges: true,
    top: 'Kashmiri Saffron, Pink Pepper',
    heart: 'Smoked Oud, Black Rose',
    base: 'Bronze Amber, Labdanum',
    topShort: 'KASHMIRI SAFFRON',
    heartShort: 'SMOKED OUD',
    baseShort: 'BRONZE AMBER',
    price50: 24500,
    price100: 38500,
    longevity: '14 HRS',
    longevityPct: '92%',
    sillage: 'INTENSE',
    sillagePct: '88%',
    archColor: '#3A2C15',
    auraColor: 'rgba(212, 174, 98, 0.28)',
    curveOffset: '5%',
  },
  {
    id: 'crimson-damask',
    catalogId: 'crimson-damask',
    index: '03 / 06 · EXTRAIT DE PARFUM',
    name: 'CRIMSON DAMASK',
    desc: 'Smoked Damask rose macerated in dark oud resin and warm velvet amber.',
    img: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    imageFilter: 'sepia(0.32) saturate(1.42) hue-rotate(-34deg) contrast(1.05)',
    top: 'Crimson Saffron, Blood Orange',
    heart: 'Damask Rose, Frankincense',
    base: 'Aged Oud, Velvet Amber',
    topShort: 'CRIMSON SAFFRON',
    heartShort: 'DAMASK ROSE',
    baseShort: 'VELVET AMBER',
    price50: 24500,
    price100: 38500,
    longevity: '16 HRS',
    longevityPct: '96%',
    sillage: 'OPULENT',
    sillagePct: '92%',
    archColor: '#2D2112',
    auraColor: 'rgba(176, 134, 66, 0.3)',
    curveOffset: '8%',
  },
  {
    id: 'noir-oud',
    catalogId: 'noir-oud',
    index: '04 / 06 · EXTRAIT DE PARFUM',
    name: 'NOIR OUD',
    desc: 'Aged Cambodian oud layered with black cardamom, labdanum, and smoked cedar.',
    img: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    top: 'Black Cardamom, Elemi',
    heart: 'Cambodian Oud, Guaiac Wood',
    base: 'Labdanum, Smoked Cedar',
    topShort: 'BLACK CARDAMOM',
    heartShort: 'CAMBODIAN OUD',
    baseShort: 'SMOKED CEDAR',
    price50: 24500,
    price100: 38500,
    longevity: '18 HRS',
    longevityPct: '98%',
    sillage: 'PROFOUND',
    sillagePct: '95%',
    archColor: '#1E1910',
    auraColor: 'rgba(212, 174, 98, 0.22)',
    curveOffset: '11%',
  },
  {
    id: 'saffron-eclipse',
    catalogId: 'saffron-eclipse',
    index: '05 / 06 · EXTRAIT DE PARFUM',
    name: 'SAFFRON ECLIPSE',
    desc: 'Kashmir saffron threads infused with liquid myrrh and toasted tonka bean.',
    img: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    imageFilter: 'sepia(0.24) saturate(1.45) hue-rotate(-6deg) brightness(1.06)',
    top: 'Saffron Threads, Bitter Almond',
    heart: 'Liquid Myrrh, Benzoin',
    base: 'Toasted Tonka, Dark Vanilla',
    topShort: 'SAFFRON THREADS',
    heartShort: 'LIQUID MYRRH',
    baseShort: 'TOASTED TONKA',
    price50: 24500,
    price100: 38500,
    longevity: '14 HRS',
    longevityPct: '90%',
    sillage: 'WARM',
    sillagePct: '82%',
    archColor: '#362813',
    auraColor: 'rgba(223, 185, 110, 0.28)',
    curveOffset: '14%',
  },
  {
    id: 'smoked-ambergris',
    catalogId: 'smoked-amber',
    index: '06 / 06 · EXTRAIT DE PARFUM',
    name: 'SMOKED AMBERGRIS',
    desc: 'Sea-aged black ambergris veiled in charred Atlas cedar and dry vetiver.',
    img: '/assets/aistudio/35df865a-1ca7-433d-9493-0a699f7424bd_dbce7d57.webp',
    featherEdges: true,
    top: 'Sea Salt, Juniper Berry',
    heart: 'Black Ambergris, Cypriol',
    base: 'Atlas Cedar, Dry Vetiver',
    topShort: 'SEA SALT',
    heartShort: 'BLACK AMBERGRIS',
    baseShort: 'ATLAS CEDAR',
    price50: 24500,
    price100: 38500,
    longevity: '15 HRS',
    longevityPct: '93%',
    sillage: 'MAGNETIC',
    sillagePct: '86%',
    archColor: '#241D12',
    auraColor: 'rgba(191, 175, 146, 0.22)',
    curveOffset: '17%',
  },
]

function wrappedDistance(idx: number, pos: number, total: number): number {
  let d = (((idx - pos) % total) + total) % total
  if (d >= total / 2) d -= total
  return d
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2
}

interface ReserveOrbitalSectionProps {
  onAcquire: (scentId: ScentId, size: FlaconSize, qty: number) => void
}

export function ReserveOrbitalSection({
  onAcquire,
}: ReserveOrbitalSectionProps) {
  const total = RESERVE_SCENTS.length
  const sectionRef = useRef<HTMLElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const bottleRefs = useRef<Array<HTMLButtonElement | null>>([])
  const archPathRef = useRef<SVGPathElement | null>(null)
  const modalRef = useRef<HTMLDivElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  // Continuous orbital flow physics refs
  const targetPosRef = useRef(1) // Start centered on SAFFRON OUD
  const currentPosRef = useRef(1)
  const startPosRef = useRef(1)
  const flightStartRef = useRef(0)
  const flightDirRef = useRef(0)
  const animFrameRef = useRef<number | null>(null)
  const maskTimerRef = useRef<number | null>(null)

  const [activeIdx, setActiveIdx] = useState(1)
  const [displayIdx, setDisplayIdx] = useState(1)
  const [maskOut, setMaskOut] = useState(false)
  const [isInView, setIsInView] = useState(false)
  const [isTouching, setIsTouching] = useState(false)
  const [dossierOpen, setDossierOpen] = useState(false)
  const [selectedSize, setSelectedSize] = useState<FlaconSize>(100)
  const [justAdded, setJustAdded] = useState(false)

  const activeScent = RESERVE_SCENTS[activeIdx] ?? RESERVE_SCENTS[1]
  const displayScent = RESERVE_SCENTS[displayIdx] ?? RESERVE_SCENTS[1]

  const renderPositions = useCallback(
    (pos: number, flightArc = 0, dir = 0) => {
      const stageWidth = stageRef.current?.clientWidth || window.innerWidth
      const spacing = Math.max(150, Math.min(290, stageWidth * 0.23))

      bottleRefs.current.forEach((btn, idx) => {
        if (!btn) return
        const d = wrappedDistance(idx, pos, total)
        const absD = Math.abs(d)

        const x = d * spacing
        const liftY = -flightArc * (34 + absD * 10)
        const y = -18 + d * d * 18 + liftY
        const bankRot = -dir * flightArc * 8.5
        const rot = d * 7.5 + bankRot
        const flightScale = 1 + flightArc * 0.045
        const scale = Math.max(0.45, (1.1 - absD * 0.21) * flightScale)
        const opacity =
          absD >= 2.65
            ? 0
            : Math.max(0, Math.min(1, 1.12 - Math.pow(absD / 2.65, 2.1)))
        const z = Math.round(40 - absD * 10)

        btn.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        btn.style.opacity = opacity.toFixed(3)
        btn.style.zIndex = String(z)
        btn.style.pointerEvents = absD < 2.35 ? 'auto' : 'none'
        btn.style.filter =
          absD < 0.5
            ? `drop-shadow(0 ${(30 + flightArc * 16).toFixed(0)}px ${(54 + flightArc * 18).toFixed(0)}px rgba(0, 0, 0, 0.88))`
            : `drop-shadow(0 ${(18 + flightArc * 12).toFixed(0)}px ${(32 + flightArc * 14).toFixed(0)}px rgba(0, 0, 0, 0.68))`
      })
    },
    [total]
  )

  const startFlowLoop = useCallback(() => {
    const step = (now: number) => {
      const elapsed = now - flightStartRef.current
      const duration = 900
      const t = Math.min(1, elapsed / duration)
      const eased = easeInOutQuart(t)

      currentPosRef.current =
        startPosRef.current + (targetPosRef.current - startPosRef.current) * eased
      const flightArc = Math.sin(t * Math.PI)
      renderPositions(currentPosRef.current, flightArc, flightDirRef.current)

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step)
      } else {
        currentPosRef.current = targetPosRef.current
        renderPositions(currentPosRef.current, 0, 0)
        animFrameRef.current = null
      }
    }

    animFrameRef.current = requestAnimationFrame(step)
  }, [renderPositions])

  const flowTo = useCallback(
    (nextTarget: number) => {
      if (nextTarget === targetPosRef.current) return

      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      startPosRef.current = currentPosRef.current
      targetPosRef.current = nextTarget
      flightDirRef.current = nextTarget > startPosRef.current ? 1 : -1
      flightStartRef.current = performance.now()

      const nextIdx = ((nextTarget % total) + total) % total
      setActiveIdx(nextIdx)

      if (prefersReduced) {
        currentPosRef.current = nextTarget
        renderPositions(nextTarget, 0, 0)
        setDisplayIdx(nextIdx)
        return
      }

      if (animFrameRef.current === null) {
        startFlowLoop()
      }

      // Organic scale breath on sculpted SVG arch
      if (archPathRef.current) {
        archPathRef.current.style.transform = 'scaleY(1.04)'
        window.setTimeout(() => {
          if (archPathRef.current) {
            archPathRef.current.style.transform = 'scaleY(1)'
          }
        }, 360)
      }

      // Masked slide-up text transition
      if (maskTimerRef.current !== null) {
        window.clearTimeout(maskTimerRef.current)
      }
      setMaskOut(true)
      maskTimerRef.current = window.setTimeout(() => {
        setDisplayIdx(nextIdx)
        setMaskOut(false)
      }, 200)
    },
    [renderPositions, startFlowLoop, total]
  )

  // Initial layout + resize sync
  useEffect(() => {
    renderPositions(currentPosRef.current, 0, 0)
    const onResize = () => renderPositions(currentPosRef.current, 0, 0)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current)
      }
      if (maskTimerRef.current !== null) {
        window.clearTimeout(maskTimerRef.current)
      }
    }
  }, [renderPositions])

  // Viewport visibility observer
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

  // Automatic 5-second orbital carousel slide while in view and dossier modal is closed
  useEffect(() => {
    if (!isInView || dossierOpen || isTouching) return

    const timer = window.setTimeout(() => {
      flowTo(targetPosRef.current + 1)
    }, AUTO_SLIDE_MS)

    return () => window.clearTimeout(timer)
  }, [activeIdx, dossierOpen, flowTo, isInView, isTouching])

  // Scoped keyboard navigation (Left/Right when in view, Escape for modal)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (dossierOpen) {
        if (e.key === 'Escape') setDossierOpen(false)
        return
      }
      if (!isInView) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        flowTo(targetPosRef.current + 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        flowTo(targetPosRef.current - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dossierOpen, isInView, flowTo])

  // Smooth GSAP entrance for Olfactory Dossier Modal
  useEffect(() => {
    if (!dossierOpen || !modalRef.current || !panelRef.current) return
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        modalRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.32, ease: 'power3.out' }
      )
      gsap.fromTo(
        panelRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.48, ease: 'power4.out' }
      )
    }, modalRef)

    return () => ctx.revert()
  }, [dossierOpen])

  const handleBottleClick = (idx: number) => {
    const d = wrappedDistance(idx, targetPosRef.current, total)
    if (Math.abs(d) > 0.01) {
      flowTo(targetPosRef.current + Math.round(d))
    } else {
      setDossierOpen(true)
    }
  }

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
      flowTo(targetPosRef.current + (dx < 0 ? 1 : -1))
    }
  }

  const handleAddFromDossier = () => {
    onAcquire(activeScent.catalogId, selectedSize, 1)
    setJustAdded(true)
    window.setTimeout(() => {
      setJustAdded(false)
      setDossierOpen(false)
    }, 900)
  }

  const activeModalPrice =
    selectedSize === 50 ? activeScent.price50 : activeScent.price100

  return (
    <section
      ref={sectionRef}
      id="chapter-04"
      data-chapter-id="chapter-04"
      aria-label="Velour Oud Reserve Collection Orbital Showcase"
      className="hairline-t relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-obsidian text-warm-ivory"
    >
      {/* 0A. Dynamic Midnight Gold Radial Spotlight & Diagonal Corner Studio Blooms */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(ellipse 36% 32% at 90% 8%, rgba(223, 185, 110, 0.14) 0%, transparent 72%), radial-gradient(ellipse 34% 30% at 10% 92%, rgba(142, 106, 52, 0.14) 0%, transparent 72%), radial-gradient(circle at 50% 52%, rgba(223, 185, 110, 0.16) 0%, ${activeScent.auraColor} 34%, rgba(9, 9, 9, 0) 68%)`,
        }}
        className="reserve-stage-aura pointer-events-none absolute inset-0 z-0 select-none"
      />

      {/* 0B. Ambient Drifting Gold Dust Motes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 select-none"
      >
        <span
          className="reserve-gold-mote absolute top-[38%] left-[24%] h-1 w-1 rounded-full bg-champagne-gold/60"
          style={{ animationDelay: '0s' }}
        />
        <span
          className="reserve-gold-mote absolute top-[58%] left-[38%] h-1.5 w-1.5 rounded-full bg-champagne-gold/40"
          style={{ animationDelay: '-2.2s', animationDuration: '8.5s' }}
        />
        <span
          className="reserve-gold-mote absolute top-[34%] left-[62%] h-1 w-1 rounded-full bg-champagne-gold/55"
          style={{ animationDelay: '-1.4s', animationDuration: '6.8s' }}
        />
        <span
          className="reserve-gold-mote absolute top-[54%] left-[74%] h-1 w-1 rounded-full bg-champagne-gold/45"
          style={{ animationDelay: '-3.8s', animationDuration: '9s' }}
        />
        <span
          className="reserve-gold-mote absolute top-[28%] left-[51%] h-1 w-1 rounded-full bg-champagne-gold/50"
          style={{ animationDelay: '-4.5s', animationDuration: '7.6s' }}
        />
      </div>

      {/* 1. Centered Active Fragrance Details & Live Olfactory Triad */}
      <div className="relative z-40 flex w-full flex-col items-center px-4 pt-20 text-center md:px-14 md:pt-16">
        <div className="mb-1.5 overflow-hidden">
          <span
            className={`reserve-title-mask block font-label text-[10px] uppercase tracking-[0.28em] tabular-nums text-champagne-gold ${
              maskOut ? 'reserve-title-mask-out' : ''
            }`}
          >
            {displayScent.index}
          </span>
        </div>

        <div className="mb-2 overflow-hidden">
          <h2
            className={`reserve-title-mask midnight-gold-text font-display text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[0.98] font-normal uppercase tracking-[-0.02em] ${
              maskOut ? 'reserve-title-mask-out' : ''
            }`}
          >
            {displayScent.name}
          </h2>
        </div>

        <div className="mb-4 max-w-xl overflow-hidden">
          <p
            className={`reserve-title-mask font-body text-[16px] leading-relaxed text-on-surface-variant text-pretty md:text-[18px] ${
              maskOut ? 'reserve-title-mask-out' : ''
            }`}
          >
            {displayScent.desc}
          </p>
        </div>

        {/* Clean Unboxed Olfactory Triad & Edition Spec Strip */}
        <div className="overflow-hidden">
          <div
            className={`reserve-title-mask flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-y border-champagne-gold/20 px-3 py-2 md:gap-x-4 md:gap-y-1.5 md:px-5 ${
              maskOut ? 'reserve-title-mask-out' : ''
            }`}
          >
            <span className="font-label text-[10px] uppercase tracking-[0.24em] text-warm-ivory/80">
              TOP:{' '}
              <span className="text-champagne-gold">
                {displayScent.topShort}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="font-label text-[10px] text-champagne-gold/45"
            >
              ·
            </span>
            <span className="font-label text-[10px] uppercase tracking-[0.24em] text-warm-ivory/80">
              HEART:{' '}
              <span className="text-champagne-gold">
                {displayScent.heartShort}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="font-label text-[10px] text-champagne-gold/45"
            >
              ·
            </span>
            <span className="font-label text-[10px] uppercase tracking-[0.24em] text-warm-ivory/80">
              BASE:{' '}
              <span className="text-champagne-gold">
                {displayScent.baseShort}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="font-label text-[10px] text-champagne-gold/45"
            >
              ·
            </span>
            <span className="font-label text-[10px] uppercase tracking-[0.24em] tabular-nums text-warm-ivory">
              100 ML · {formatLkr(displayScent.price100)}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Sculpted Dynamic-Color SVG Arch + Curved Champagne-Gold Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-[54svh] select-none items-end justify-center"
      >
        <svg
          className="h-full w-full max-w-[1220px]"
          viewBox="0 0 1160 520"
          preserveAspectRatio="xMidYMax slice"
          fill="none"
        >
          <path
            ref={archPathRef}
            d="M 40 520 C 70 290, 210 120, 440 130 C 590 136, 650 65, 810 85 C 990 108, 1080 280, 1120 520 Z"
            fill={activeScent.archColor}
            className="reserve-arch-path"
          />
          <path
            d="M 40 520 C 70 290, 210 120, 440 130 C 590 136, 650 65, 810 85 C 990 108, 1080 280, 1120 520"
            stroke="#DFB96E"
            strokeOpacity="0.45"
            strokeWidth="1.1"
            fill="none"
          />
          <defs>
            <path
              id="velour-reserve-curve"
              d="M 115 470 C 185 265, 360 190, 560 225 C 760 260, 920 350, 1035 480"
            />
          </defs>
          <text
            fill="#D4AE62"
            fillOpacity="0.28"
            fontFamily="Cormorant Garamond, serif"
            fontSize="88"
            fontWeight="500"
            letterSpacing="10"
          >
            <textPath
              href="#velour-reserve-curve"
              startOffset={activeScent.curveOffset}
            >
              RESERVE · EXTRAIT
            </textPath>
          </text>
        </svg>
      </div>

      {/* 3. Continuous 6-Bottle Orbital Flow Carousel Stage */}
      <div
        ref={stageRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => setIsTouching(false)}
        className="relative z-30 flex w-full flex-1 touch-pan-y items-center justify-center py-4"
      >
        <div className="relative h-[380px] w-full sm:h-[490px] md:h-[520px]">
          {RESERVE_SCENTS.map((scent, idx) => (
            <button
              key={scent.id}
              ref={(node) => {
                bottleRefs.current[idx] = node
              }}
              type="button"
              data-index={idx}
              aria-label={scent.name}
              onClick={() => handleBottleClick(idx)}
              className="reserve-carousel-bottle focus-visible:outline focus-visible:outline-1 focus-visible:outline-champagne-gold"
            >
              <img
                src={scent.img}
                alt={`${scent.name} luxury perfume bottle`}
                style={
                  scent.imageFilter ? { filter: scent.imageFilter } : undefined
                }
                className={`h-[240px] w-auto select-none object-contain sm:h-[330px] md:h-[360px] ${
                  scent.featherEdges ? 'flacon-edge-clean' : ''
                }`}
              />
            </button>
          ))}

          {/* Locked Centered Champagne-Gold Action Control + Flow Arrows */}
          <div className="absolute top-[84%] left-1/2 z-50 flex max-w-[calc(100vw-24px)] -translate-x-1/2 -translate-y-1/2 items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Previous fragrance"
              onClick={() => flowTo(targetPosRef.current - 1)}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-champagne-gold/70 bg-obsidian text-champagne-gold transition-colors duration-200 hover:border-champagne-gold hover:bg-champagne-gold hover:text-obsidian"
            >
              <span className="font-label text-xs">←</span>
            </button>

            <button
              type="button"
              onClick={() => setDossierOpen(true)}
              className="flex h-11 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#F6ECD7] via-[#DFB96E] to-[#B68C41] px-5 text-[#090909] shadow-[0_10px_32px_rgba(212,174,98,0.22)] transition-all duration-200 hover:brightness-105 sm:gap-3 sm:px-7"
            >
              <span className="font-label text-[10px] font-medium uppercase tracking-[0.22em] sm:tracking-[0.26em]">
                EXPLORE
                <span className="hidden sm:inline"> {activeScent.name}</span>
              </span>
              <span className="font-label text-xs">→</span>
            </button>

            <button
              type="button"
              aria-label="Next fragrance"
              onClick={() => flowTo(targetPosRef.current + 1)}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-champagne-gold/70 bg-obsidian text-champagne-gold transition-colors duration-200 hover:border-champagne-gold hover:bg-champagne-gold hover:text-obsidian"
            >
              <span className="font-label text-xs">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5. Interactive Olfactory Dossier Modal */}
      {dossierOpen && (
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="reserve-dossier-title"
          onClick={(e) => {
            if (e.target === modalRef.current) setDossierOpen(false)
          }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/85 p-3 backdrop-blur-sm sm:p-5 md:p-8"
        >
          <div
            ref={panelRef}
            className="relative grid max-h-[90svh] w-full max-w-3xl grid-cols-1 items-center gap-5 overflow-y-auto border border-champagne-gold/35 bg-obsidian p-5 sm:gap-8 sm:p-7 md:grid-cols-12 md:p-10"
          >
            <button
              type="button"
              aria-label="Close scent dossier"
              onClick={() => setDossierOpen(false)}
              className="absolute top-4 right-4 flex h-11 w-11 cursor-pointer items-center justify-center text-[#BFAF92]/75 transition-colors duration-200 hover:text-brushed-gold sm:top-5 sm:right-5 sm:h-9 sm:w-9"
            >
              <span className="font-label text-lg leading-none">×</span>
            </button>

            {/* Left: Frameless Bottle Preview */}
            <div className="flex flex-col items-center justify-center py-4 sm:py-6 md:col-span-5">
              <img
                src={activeScent.img}
                alt={`${activeScent.name} perfume bottle`}
                style={
                  activeScent.imageFilter
                    ? { filter: activeScent.imageFilter }
                    : undefined
                }
                className={`h-[180px] w-auto object-contain sm:h-[260px] ${
                  activeScent.featherEdges ? 'flacon-edge-clean' : ''
                }`}
              />
            </div>

            {/* Right: Olfactory Pyramid + Meters + Size + Bag CTA */}
            <div className="flex flex-col gap-5 md:col-span-7">
              <div>
                <span className="mb-1 block font-label text-[10px] uppercase tracking-[0.26em] text-champagne-gold">
                  {activeScent.index}
                </span>
                <h3
                  id="reserve-dossier-title"
                  className="font-display text-3xl font-normal uppercase tracking-[0.06em] text-warm-ivory"
                >
                  {activeScent.name}
                </h3>
                <p className="mt-2 font-body text-[17px] leading-relaxed text-on-surface-variant">
                  {activeScent.desc}
                </p>
              </div>

              {/* Olfactory Pyramid Rows */}
              <div className="divide-y divide-champagne-gold/15 border-t border-champagne-gold/20">
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <span className="font-label text-[10px] uppercase tracking-[0.24em] text-champagne-gold">
                    01 / TOP
                  </span>
                  <span className="text-right font-body text-[17px] text-warm-ivory">
                    {activeScent.top}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <span className="font-label text-[10px] uppercase tracking-[0.24em] text-champagne-gold">
                    02 / HEART
                  </span>
                  <span className="text-right font-body text-[17px] text-warm-ivory">
                    {activeScent.heart}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <span className="font-label text-[10px] uppercase tracking-[0.24em] text-champagne-gold">
                    03 / BASE
                  </span>
                  <span className="text-right font-body text-[17px] text-warm-ivory">
                    {activeScent.base}
                  </span>
                </div>
              </div>

              {/* Longevity & Sillage Meters */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="mb-1.5 flex justify-between">
                    <span className="font-label text-[10px] uppercase tracking-[0.22em] text-warm-ivory/80">
                      LONGEVITY
                    </span>
                    <span className="font-label text-[10px] tracking-[0.22em] tabular-nums text-champagne-gold">
                      {activeScent.longevity}
                    </span>
                  </div>
                  <div className="relative h-px w-full bg-champagne-gold/20">
                    <div
                      className="h-px bg-champagne-gold transition-all duration-500"
                      style={{ width: activeScent.longevityPct }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 flex justify-between">
                    <span className="font-label text-[10px] uppercase tracking-[0.22em] text-warm-ivory/80">
                      SILLAGE
                    </span>
                    <span className="font-label text-[10px] tracking-[0.22em] text-champagne-gold">
                      {activeScent.sillage}
                    </span>
                  </div>
                  <div className="relative h-px w-full bg-champagne-gold/20">
                    <div
                      className="h-px bg-champagne-gold transition-all duration-500"
                      style={{ width: activeScent.sillagePct }}
                    />
                  </div>
                </div>
              </div>

              {/* Volume Selector + Add to Private Bag CTA */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2">
                  {([50, 100] as FlaconSize[]).map((sz) => {
                    const active = selectedSize === sz
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`min-h-[40px] cursor-pointer border px-4 py-2 transition-colors ${
                          active
                            ? 'border-champagne-gold bg-champagne-gold/10 text-champagne-gold'
                            : 'border-champagne-gold/35 text-warm-ivory/80 hover:border-champagne-gold'
                        }`}
                      >
                        <span className="font-label text-[10px] tracking-[0.24em] tabular-nums">
                          {sz} ML
                        </span>
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleAddFromDossier}
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-champagne-gold px-5 py-2.5 text-obsidian transition-colors duration-200 hover:bg-warm-ivory sm:min-h-[42px] sm:w-auto sm:px-6"
                >
                  <span className="font-label text-[10px] font-medium uppercase tracking-[0.2em] tabular-nums sm:tracking-[0.24em]">
                    {justAdded
                      ? 'ADDED TO PRIVATE BAG'
                      : `ADD TO PRIVATE BAG — ${formatLkr(activeModalPrice)}`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
