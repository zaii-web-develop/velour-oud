import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type TouchEvent,
} from 'react'
import {
  BOTANICAL_IMAGES,
  CATALOG_LIST,
  type FlaconSize,
  type ScentId,
} from '../data/catalog'
import { MagneticButton } from './MagneticButton'

interface CollectionSectionProps {
  onQuickAdd: (scentId: ScentId, size: FlaconSize) => void
  onConfigureScent: (scentId: ScentId) => void
}

const AUTO_SLIDE_MS = 5000
const HEADLINE_SLOT_HEIGHT = 200
const STORY_SLOT_HEIGHT = 96

const MOBILE_SHORT_NAMES: Record<ScentId, string> = {
  'noir-oud': 'Noir',
  'smoked-amber': 'Amber',
  'saffron-eclipse': 'Saffron',
  'crimson-damask': 'Damask',
}

export function CollectionSection({
  onQuickAdd,
  onConfigureScent,
}: CollectionSectionProps) {
  const total = CATALOG_LIST.length
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState<FlaconSize>(50)
  const [cycleKey, setCycleKey] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isInView, setIsInView] = useState(true)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  const sectionRef = useRef<HTMLElement | null>(null)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  const activeScent = CATALOG_LIST[activeIndex] ?? CATALOG_LIST[0]
  const activePrice = activeScent.prices[selectedSize]

  // Watchmaker 36 degree ticks for the SVG astrolabe dial
  const degreeTicks = useMemo(
    () => Array.from({ length: 36 }, (_, i) => i * 10),
    []
  )

  const selectIndex = useCallback(
    (next: number) => {
      setActiveIndex(((next % total) + total) % total)
      setCycleKey((k) => k + 1)
    },
    [total]
  )

  // Track viewport visibility + ArrowLeft/ArrowRight keyboard controls
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting)
      },
      { threshold: 0.25 }
    )
    obs.observe(el)

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isInView) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'ArrowLeft') selectIndex(activeIndex - 1)
      if (e.key === 'ArrowRight') selectIndex(activeIndex + 1)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      obs.disconnect()
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeIndex, isInView, selectIndex])

  // Automatic 5-second luxury slide (respects reduced motion & touch pause)
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (prefersReduced || isPaused) return

    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % total)
      setCycleKey((k) => k + 1)
    }, AUTO_SLIDE_MS)

    return () => window.clearTimeout(timer)
  }, [activeIndex, cycleKey, isPaused, total])

  // Desktop fine-pointer multi-plane parallax
  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    setParallax({ x: nx, y: ny })
  }

  // Natural horizontal thumb swipe without blocking vertical scroll
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    setIsPaused(true)
    const t = e.touches[0]
    if (!t) return
    touchStartRef.current = { x: t.clientX, y: t.clientY }
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    setIsPaused(false)
    const start = touchStartRef.current
    touchStartRef.current = null
    const t = e.changedTouches[0]
    if (!start || !t) return

    const dx = t.clientX - start.x
    const dy = t.clientY - start.y

    if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        selectIndex(activeIndex + 1)
      } else {
        selectIndex(activeIndex - 1)
      }
    }
  }

  return (
    <section
      ref={sectionRef}
      id="chapter-02"
      data-chapter-id="chapter-02"
      aria-label="Signature Fragrance Showcase"
      onPointerMove={handlePointerMove}
      style={{ '--aura-color': activeScent.auraHex } as CSSProperties}
      className="velour-aura hairline-t relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-obsidian"
    >
      {/* 4-Corner Floating Macro Scent Notes with Subtle Multi-Plane Depth Parallax */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 select-none overflow-hidden"
      >
        <img
          src={BOTANICAL_IMAGES.oud}
          alt=""
          style={{
            transform: `translate3d(${parallax.x * -14}px, ${parallax.y * -10}px, 0) rotate(-12deg)`,
          }}
          className="absolute top-16 left-2 h-auto w-16 object-contain opacity-35 transition-transform duration-700 ease-out sm:w-24 md:top-20 md:left-10 md:w-32 md:opacity-65"
        />
        <img
          src={BOTANICAL_IMAGES.saffron}
          alt=""
          style={{
            transform: `translate3d(${parallax.x * 16}px, ${parallax.y * -12}px, 0) rotate(6deg)`,
          }}
          className="botanical-feather absolute top-14 right-2 h-20 w-20 object-contain opacity-45 mix-blend-lighten transition-transform duration-700 ease-out sm:h-28 sm:w-28 md:top-16 md:right-10 md:h-44 md:w-44 md:opacity-75"
        />
        <img
          src={BOTANICAL_IMAGES.rose}
          alt=""
          style={{
            transform: `translate3d(${parallax.x * -12}px, ${parallax.y * 14}px, 0)`,
          }}
          className="botanical-feather hidden h-32 w-32 object-contain opacity-65 mix-blend-lighten transition-transform duration-700 ease-out md:bottom-28 md:left-10 md:block md:h-36 md:w-36"
        />
        <img
          src={BOTANICAL_IMAGES.amber}
          alt=""
          style={{
            transform: `translate3d(${parallax.x * 14}px, ${parallax.y * 12}px, 0)`,
          }}
          className="botanical-feather hidden h-32 w-32 object-contain opacity-75 mix-blend-lighten transition-transform duration-700 ease-out md:right-10 md:bottom-28 md:block md:h-40 md:w-40"
        />
      </div>

      {/* Top Screenplay Bar + Haute Parfumerie Telemetry Specs */}
      <div className="hairline-b relative z-30 w-full px-5 py-4 md:px-14 md:py-5">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="micro-label !text-champagne-gold">
              02 · THE COLLECTION
              <span className="hidden sm:inline">
                {' '}
                — EXT. OBSIDIAN GALLERY — NIGHT
              </span>
            </span>
          </div>

          <div className="flex items-center gap-6 md:gap-8">
            <span className="micro-label hidden md:inline">
              ORIGIN · {activeScent.origin}
            </span>
            <span className="micro-label hidden sm:inline">
              SILLAGE · {activeScent.sillage}
            </span>
            <span className="micro-label !text-warm-ivory/80 tabular-nums">
              {activeScent.concentration}
            </span>
          </div>
        </div>
      </div>

      {/* Center Stage: Sculptural Horological Bottle Stage + Editorial Typography */}
      <div className="relative z-30 mx-auto grid w-full max-w-[1480px] flex-1 grid-cols-12 items-center px-5 py-3 md:px-14 md:py-6">
        {/* Swipeable Bottle Stage (cols 1-12 on mobile, cols 1-7 on desktop) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative col-span-12 flex h-[285px] touch-pan-y items-center justify-center sm:h-[360px] lg:col-span-7 lg:h-[520px]"
        >
          {/* Sculptural Horological Gold Astrolabe Halo behind Active Flacon */}
          <div
            aria-hidden="true"
            style={{
              transform: `translate3d(calc(-50% + ${parallax.x * 6}px), calc(-50% + ${parallax.y * 6}px), 0)`,
            }}
            className="pointer-events-none absolute top-1/2 left-1/2 h-[250px] w-[250px] transition-transform duration-700 ease-out sm:h-[320px] sm:w-[320px] lg:top-[50%] lg:left-[58%] lg:h-[430px] lg:w-[430px]"
          >
            <svg
              viewBox="0 0 400 400"
              className="h-full w-full overflow-visible"
            >
              {/* Outer stationary architectural ring & cardinal hairlines */}
              <circle
                cx="200"
                cy="200"
                r="188"
                fill="none"
                stroke="rgba(244, 241, 234, 0.08)"
                strokeWidth="0.75"
              />
              <line
                x1="0"
                y1="200"
                x2="40"
                y2="200"
                stroke="rgba(201, 168, 106, 0.35)"
                strokeWidth="0.75"
              />
              <line
                x1="360"
                y1="200"
                x2="400"
                y2="200"
                stroke="rgba(201, 168, 106, 0.35)"
                strokeWidth="0.75"
              />
              <line
                x1="200"
                y1="0"
                x2="200"
                y2="34"
                stroke="rgba(201, 168, 106, 0.35)"
                strokeWidth="0.75"
              />

              {/* Rotating Watchmaker Degree Dial synced to activeIndex */}
              <g
                style={{
                  transform: `rotate(${activeIndex * 45}deg)`,
                  transformOrigin: '200px 200px',
                  transition: 'transform 950ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <circle
                  cx="200"
                  cy="200"
                  r="162"
                  fill="none"
                  stroke="rgba(201, 168, 106, 0.24)"
                  strokeWidth="0.75"
                  strokeDasharray="3 7"
                />
                {degreeTicks.map((deg) => (
                  <line
                    key={deg}
                    x1="200"
                    y1="14"
                    x2="200"
                    y2={deg % 90 === 0 ? '26' : '19'}
                    stroke={
                      deg % 90 === 0
                        ? 'rgba(201, 168, 106, 0.65)'
                        : 'rgba(244, 241, 234, 0.16)'
                    }
                    strokeWidth="0.75"
                    transform={`rotate(${deg} 200 200)`}
                  />
                ))}
              </g>

              {/* Counter-rotating inner champagne-gold arc */}
              <g
                style={{
                  transform: `rotate(${-activeIndex * 60}deg)`,
                  transformOrigin: '200px 200px',
                  transition: 'transform 1100ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <circle
                  cx="200"
                  cy="200"
                  r="128"
                  fill="none"
                  stroke="rgba(201, 168, 106, 0.18)"
                  strokeWidth="0.75"
                  strokeDasharray="48 24"
                />
              </g>
            </svg>
          </div>

          {/* Warm Obsidian Plinth Specular Caustic Pool beneath Active Flacon */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[84%] left-1/2 h-10 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne-gold/15 blur-xl lg:top-[84%] lg:left-[58%] lg:w-64"
          />

          {/* 4 Clickable / Tap-Ready Perfume Bottle Slots */}
          {CATALOG_LIST.map((fragrance, idx) => {
            const slotOffset = (((idx - activeIndex) % total) + total) % total
            const isForeground = slotOffset === 0
            return (
              <button
                key={fragrance.id}
                type="button"
                data-index={idx}
                data-slot={slotOffset}
                aria-label={`Select ${fragrance.name}`}
                onClick={() => selectIndex(idx)}
                className="bottle-slot group focus-visible:outline focus-visible:outline-1 focus-visible:outline-champagne-gold"
              >
                <div
                  className={`relative flex flex-col items-center ${
                    isForeground ? 'flacon-float-active' : ''
                  }`}
                >
                  <img
                    src={fragrance.bottleCutout}
                    alt={`${fragrance.name} luxury perfume bottle`}
                    className="h-auto w-[142px] select-none object-contain transition-transform duration-500 sm:w-[186px] lg:w-[244px]"
                  />

                  {/* Polished Obsidian Mirror Reflection on Foreground Bottle */}
                  {isForeground && (
                    <img
                      src={fragrance.bottleCutout}
                      alt=""
                      aria-hidden="true"
                      className="flacon-reflection pointer-events-none -mt-2 h-16 w-[142px] -scale-y-100 select-none object-cover object-bottom opacity-60 blur-[1.2px] sm:h-20 sm:w-[186px] lg:h-24 lg:w-[244px]"
                    />
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* MOBILE & TABLET (< 1024px): 1-Tap Scent Tabs with Live 5s Gold Progress + Unclipped Details */}
        <div className="col-span-12 flex flex-col gap-4 pt-1 lg:hidden">
          <div
            role="tablist"
            aria-label="Select fragrance"
            className="grid grid-cols-4 border-y border-warm-ivory/10"
          >
            {CATALOG_LIST.map((fragrance, idx) => {
              const isActive = idx === activeIndex
              return (
                <button
                  key={fragrance.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => selectIndex(idx)}
                  className={`relative flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-0.5 px-1 py-2 transition-colors ${
                    isActive
                      ? 'bg-warm-ivory/[0.03] text-warm-ivory'
                      : 'text-warm-ivory/40 active:text-warm-ivory'
                  }`}
                >
                  <span className="font-label text-[9px] tabular-nums tracking-[0.2em] text-champagne-gold/80">
                    0{idx + 1}
                  </span>
                  <span className="font-label text-[10px] uppercase tracking-[0.16em]">
                    {MOBILE_SHORT_NAMES[fragrance.id]}
                  </span>
                  {/* Live 5-Second Auto-Slide Progress Sweep */}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-warm-ivory/10">
                      <span
                        key={`mob-bar-${cycleKey}`}
                        className={`autoslide-bar block h-full w-full bg-champagne-gold ${
                          isPaused || !isInView ? 'autoslide-paused' : ''
                        }`}
                      />
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Mobile Active Title + Story + Inline Volume Toggle */}
          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <h2 className="font-display text-[38px] leading-[0.94] font-normal uppercase tracking-[-0.02em] text-warm-ivory sm:text-[52px]">
              {activeScent.rollerLines[0]} {activeScent.rollerLines[1]}
            </h2>
            <p className="max-w-md font-body text-[15px] leading-snug text-on-surface-variant sm:text-[17px]">
              {activeScent.storyLine1} {activeScent.storyLine2}
            </p>
            <span className="font-label text-[9px] uppercase tracking-[0.22em] text-champagne-gold">
              {activeScent.notesLine}
            </span>

            {/* Mobile 50ML / 100ML Quick Size Toggle */}
            <div className="mt-1 inline-flex items-center border border-warm-ivory/15">
              {([50, 100] as FlaconSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`min-h-[34px] cursor-pointer px-4 font-label text-[9px] uppercase tracking-[0.22em] transition-colors ${
                    selectedSize === sz
                      ? 'bg-warm-ivory/12 text-champagne-gold'
                      : 'text-warm-ivory/45'
                  }`}
                >
                  {sz}ML · ${activeScent.prices[sz]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* DESKTOP (>= 1024px): Right-Aligned Vertical Masked Giant Serif Roller + Direct Fragrance Rail + 5s Timer */}
        <div className="hidden flex-col items-end justify-center pr-2 text-right lg:col-span-5 lg:flex">
          {/* Live 5-Second Auto-Slide Progress Rail & Index */}
          <div className="mb-6 flex items-center gap-4">
            <span className="font-label text-[9px] uppercase tracking-[0.28em] text-warm-ivory/40">
              AUTO · 05S
            </span>
            <div className="h-px w-20 overflow-hidden bg-warm-ivory/15">
              <div
                key={`desk-bar-${cycleKey}`}
                className={`autoslide-bar h-full w-full bg-champagne-gold ${
                  isPaused || !isInView ? 'autoslide-paused' : ''
                }`}
              />
            </div>
            <span className="font-label text-[10px] uppercase tracking-[0.28em] tabular-nums text-champagne-gold">
              0{activeIndex + 1} / 0{total}
            </span>
          </div>

          {/* Giant Stacked Serif Vertical Masked Roller */}
          <div
            className="w-full overflow-hidden"
            style={{ height: `${HEADLINE_SLOT_HEIGHT}px` }}
          >
            <div
              className="roller-track"
              style={{
                transform: `translateY(-${activeIndex * HEADLINE_SLOT_HEIGHT}px)`,
              }}
            >
              {CATALOG_LIST.map((fragrance) => (
                <div
                  key={fragrance.id}
                  style={{ height: `${HEADLINE_SLOT_HEIGHT}px` }}
                  className="flex flex-col items-end justify-center"
                >
                  <h2 className="font-display text-[88px] leading-[0.88] font-normal uppercase tracking-[-0.02em] text-warm-ivory xl:text-[106px]">
                    {fragrance.rollerLines[0]}
                    <br />
                    {fragrance.rollerLines[1]}
                  </h2>
                </div>
              ))}
            </div>
          </div>

          {/* Direct 4-Fragrance Selector Rail on Desktop */}
          <div className="mt-7 flex items-center gap-6">
            {CATALOG_LIST.map((fragrance, idx) => {
              const isActive = idx === activeIndex
              return (
                <button
                  key={fragrance.id}
                  type="button"
                  onClick={() => selectIndex(idx)}
                  className={`cursor-pointer border-b pb-1.5 font-label text-[10px] uppercase tracking-[0.24em] transition-colors duration-300 ${
                    isActive
                      ? 'border-champagne-gold text-warm-ivory'
                      : 'border-transparent text-warm-ivory/35 hover:text-warm-ivory/75'
                  }`}
                >
                  0{idx + 1} · {MOBILE_SHORT_NAMES[fragrance.id]}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Bottom Bar: Desktop Story Roller + Inline Volume & Luxury Acquisition Controls */}
      <div className="hairline-t relative z-30 w-full px-5 py-4 md:px-14 md:py-6">
        <div className="mx-auto grid max-w-[1480px] grid-cols-12 items-end gap-4 md:gap-6">
          {/* Desktop-Only Bottom-Left Vertical Masked Scent Story & Notes */}
          <div
            className="hidden overflow-hidden lg:col-span-6 lg:block"
            style={{ height: `${STORY_SLOT_HEIGHT}px` }}
          >
            <div
              className="roller-track"
              style={{
                transform: `translateY(-${activeIndex * STORY_SLOT_HEIGHT}px)`,
              }}
            >
              {CATALOG_LIST.map((fragrance) => (
                <div
                  key={fragrance.id}
                  style={{ height: `${STORY_SLOT_HEIGHT}px` }}
                  className="flex flex-col justify-end gap-2"
                >
                  <p className="max-w-prose font-body text-[18px] leading-snug text-on-surface-variant">
                    {fragrance.storyLine1}
                    <br />
                    {fragrance.storyLine2}
                  </p>
                  <span className="font-label text-[10px] uppercase tracking-[0.28em] text-champagne-gold">
                    {fragrance.notesLine}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Ergonomic Thumb-Zone Action Bar (< 1024px) */}
          <div className="col-span-12 flex items-center gap-2.5 lg:hidden">
            <button
              type="button"
              aria-label="Previous fragrance"
              onClick={() => selectIndex(activeIndex - 1)}
              className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-none border border-warm-ivory/20 bg-transparent text-warm-ivory active:border-champagne-gold active:text-champagne-gold"
            >
              <span
                className="material-symbols-outlined text-lg"
                aria-hidden="true"
              >
                west
              </span>
            </button>

            <button
              type="button"
              onClick={() => onQuickAdd(activeScent.id, selectedSize)}
              className="flex h-12 flex-1 cursor-pointer items-center justify-center rounded-none border border-champagne-gold bg-champagne-gold px-4 font-label text-[10px] uppercase tracking-[0.22em] text-obsidian active:opacity-90"
            >
              ACQUIRE {selectedSize}ML · ${activePrice}
            </button>

            <button
              type="button"
              onClick={() => onConfigureScent(activeScent.id)}
              className="flex h-12 cursor-pointer items-center justify-center rounded-none border border-warm-ivory/25 bg-transparent px-4 font-label text-[10px] uppercase tracking-[0.2em] text-warm-ivory active:border-champagne-gold active:text-champagne-gold"
            >
              ENGRAVE
            </button>

            <button
              type="button"
              aria-label="Next fragrance"
              onClick={() => selectIndex(activeIndex + 1)}
              className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-none border border-warm-ivory/20 bg-transparent text-warm-ivory active:border-champagne-gold active:text-champagne-gold"
            >
              <span
                className="material-symbols-outlined text-lg"
                aria-hidden="true"
              >
                east
              </span>
            </button>
          </div>

          {/* Desktop Bottom-Right Controls (>= 1024px): Volume Switcher + Prev/Next + Acquire CTA */}
          <div className="hidden items-center justify-end gap-6 lg:col-span-6 lg:flex">
            {/* Inline 50ML / 100ML Hairline Switcher */}
            <div className="inline-flex items-center border border-warm-ivory/15">
              {([50, 100] as FlaconSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`h-10 cursor-pointer px-3.5 font-label text-[10px] uppercase tracking-[0.22em] transition-colors ${
                    selectedSize === sz
                      ? 'bg-warm-ivory/10 text-champagne-gold'
                      : 'text-warm-ivory/45 hover:text-warm-ivory'
                  }`}
                >
                  {sz}ML
                </button>
              ))}
            </div>

            {/* Sharp Hairline Prev / Next */}
            <div className="flex items-center gap-1.5">
              <button
                id="prev-scent"
                type="button"
                aria-label="Previous fragrance"
                onClick={() => selectIndex(activeIndex - 1)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-none border border-warm-ivory/15 bg-transparent text-warm-ivory transition-colors duration-200 hover:border-champagne-gold hover:text-champagne-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-champagne-gold"
              >
                <span
                  className="material-symbols-outlined text-base"
                  aria-hidden="true"
                >
                  west
                </span>
              </button>
              <button
                id="next-scent"
                type="button"
                aria-label="Next fragrance"
                onClick={() => selectIndex(activeIndex + 1)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-none border border-warm-ivory/15 bg-transparent text-warm-ivory transition-colors duration-200 hover:border-champagne-gold hover:text-champagne-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-champagne-gold"
              >
                <span
                  className="material-symbols-outlined text-base"
                  aria-hidden="true"
                >
                  east
                </span>
              </button>
            </div>

            <MagneticButton
              type="button"
              strength={0.14}
              onClick={() => onQuickAdd(activeScent.id, selectedSize)}
              className="h-10 cursor-pointer rounded-none border border-champagne-gold bg-champagne-gold px-6 font-label text-[10px] uppercase tracking-[0.26em] tabular-nums text-obsidian transition-colors duration-300 hover:bg-transparent hover:text-champagne-gold"
            >
              ACQUIRE · ${activePrice}
            </MagneticButton>

            <button
              type="button"
              onClick={() => onConfigureScent(activeScent.id)}
              className="studio-link cursor-pointer font-label text-[10px] uppercase tracking-[0.26em] text-warm-ivory/80 transition-colors duration-200 hover:text-champagne-gold"
            >
              <span>BESPOKE</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
