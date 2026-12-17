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
  formatLkr,
  type FlaconSize,
  type ScentId,
} from '../data/catalog'

const AUTO_SLIDE_MS = 5000
const HEADLINE_SLOT_HEIGHT = 200

const MOBILE_SHORT_NAMES: Record<ScentId, string> = {
  'noir-oud': 'Noir',
  'smoked-amber': 'Amber',
  'saffron-eclipse': 'Saffron',
  'crimson-damask': 'Damask',
  'azure-oud': 'Azure',
  'emerald-vetiver': 'Emerald',
  'ruby-rose': 'Ruby',
  'amber-gold': 'Gold',
  'santal-blanc': 'Santal',
}

export function CollectionSection() {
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
      { threshold: 0.15 }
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

  // Automatic 5-second luxury slide (pauses during active touch drag)
  useEffect(() => {
    if (isPaused) return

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
      {/* Floating Macro Agarwood Fragments with Multi-Plane Depth Parallax */}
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
          className="absolute top-16 left-2 h-auto w-20 object-contain opacity-45 transition-transform duration-700 ease-out sm:w-28 md:top-20 md:left-10 md:w-40 md:opacity-75"
        />
        <img
          src={BOTANICAL_IMAGES.oud}
          alt=""
          style={{
            transform: `translate3d(${parallax.x * 14}px, ${parallax.y * 12}px, 0) scaleX(-1) rotate(148deg)`,
            filter: 'sepia(0.28) brightness(0.78)',
          }}
          className="hidden h-auto w-36 object-contain opacity-50 transition-transform duration-700 ease-out md:right-10 md:bottom-24 md:block md:w-44"
        />
      </div>

      {/* Minimal Section Header */}
      <div className="relative z-30 w-full px-5 pt-6 md:px-14 md:pt-8">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4">
          <span className="micro-label !text-champagne-gold/85">
            02 · The Collection
          </span>
          <span className="micro-label !text-warm-ivory/75 tabular-nums">
            {activeScent.concentration}
          </span>
        </div>
      </div>

      {/* Center Stage: Sculptural Horological Bottle Stage + Editorial Typography */}
      <div className="relative z-30 mx-auto grid w-full max-w-[1480px] flex-1 grid-cols-12 items-center gap-y-6 px-5 py-6 md:px-14 md:py-8">
        {/* Swipeable Bottle Stage (cols 1-12 on mobile, cols 1-7 on desktop) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => setIsPaused(false)}
          className="relative col-span-12 flex h-[340px] touch-pan-y items-center justify-center sm:h-[430px] lg:col-span-7 lg:h-[620px]"
        >
          {/* Ambient Drifting Gold Dust Motes */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="archive-mote absolute top-[18%] left-[34%] h-1 w-1 rounded-full bg-champagne-gold/50" />
            <span
              className="archive-mote absolute top-[32%] right-[16%] h-0.5 w-0.5 rounded-full bg-warm-ivory/45"
              style={{ animationDelay: '2.1s' }}
            />
            <span
              className="archive-mote absolute bottom-[30%] left-[26%] h-0.5 w-0.5 rounded-full bg-champagne-gold/40"
              style={{ animationDelay: '4.3s' }}
            />
            <span
              className="archive-mote absolute right-[24%] bottom-[22%] h-1 w-1 rounded-full bg-champagne-gold/35"
              style={{ animationDelay: '6.2s' }}
            />
          </div>

          {/* Sculptural Horological Gold Astrolabe Halo behind Active Flacon */}
          <div
            aria-hidden="true"
            style={{
              transform: `translate3d(calc(-50% + ${parallax.x * 6}px), calc(-50% + ${parallax.y * 6}px), 0)`,
            }}
            className="pointer-events-none absolute top-1/2 left-1/2 h-[260px] w-[260px] transition-transform duration-700 ease-out sm:h-[340px] sm:w-[340px] lg:top-[50%] lg:left-[58%] lg:h-[450px] lg:w-[450px]"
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
                stroke="rgba(191, 175, 146, 0.14)"
                strokeWidth="0.75"
              />
              <line
                x1="0"
                y1="200"
                x2="40"
                y2="200"
                stroke="rgba(212, 174, 98, 0.48)"
                strokeWidth="0.75"
              />
              <line
                x1="360"
                y1="200"
                x2="400"
                y2="200"
                stroke="rgba(212, 174, 98, 0.48)"
                strokeWidth="0.75"
              />
              <line
                x1="200"
                y1="0"
                x2="200"
                y2="34"
                stroke="rgba(212, 174, 98, 0.48)"
                strokeWidth="0.75"
              />
              <line
                x1="200"
                y1="366"
                x2="200"
                y2="400"
                stroke="rgba(142, 106, 52, 0.42)"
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
                  stroke="rgba(212, 174, 98, 0.32)"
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
                        ? 'rgba(223, 185, 110, 0.85)'
                        : 'rgba(245, 238, 219, 0.2)'
                    }
                    strokeWidth="0.75"
                    transform={`rotate(${deg} 200 200)`}
                  />
                ))}
              </g>

              {/* Counter-rotating inner satin-bronze arc */}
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
                  stroke="rgba(142, 106, 52, 0.38)"
                  strokeWidth="0.85"
                  strokeDasharray="48 24"
                />
              </g>
            </svg>
          </div>

          {/* Warm Satin-Gold Specular Caustic Pool beneath Active Flacon */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[84%] left-1/2 h-10 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#8E6A34]/20 via-[#DFB96E]/26 to-[#8E6A34]/20 blur-xl lg:top-[84%] lg:left-[58%] lg:w-64"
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
                    style={
                      fragrance.imageFilter
                        ? { filter: fragrance.imageFilter }
                        : undefined
                    }
                    className={`h-auto w-[172px] select-none object-contain transition-transform duration-500 sm:w-[228px] lg:w-[296px] xl:w-[318px] ${
                      fragrance.featherEdges ? 'flacon-edge-clean' : ''
                    }`}
                  />

                  {/* Polished Obsidian Mirror Reflection on Foreground Bottle */}
                  {isForeground && (
                    <img
                      src={fragrance.bottleCutout}
                      alt=""
                      aria-hidden="true"
                      style={
                        fragrance.imageFilter
                          ? { filter: fragrance.imageFilter }
                          : undefined
                      }
                      className={`flacon-reflection pointer-events-none -mt-2 h-16 w-[172px] -scale-y-100 select-none object-cover object-bottom opacity-60 blur-[1.2px] sm:h-20 sm:w-[228px] lg:h-24 lg:w-[296px] xl:w-[318px] ${
                        fragrance.featherEdges ? 'flacon-edge-clean' : ''
                      }`}
                    />
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* MOBILE & TABLET (< 1024px): 1-Tap Scent Tabs + Unclipped Editorial Dossier */}
        <div className="col-span-12 flex flex-col gap-4 pt-1 lg:hidden">
          <div
            role="tablist"
            aria-label="Select fragrance"
            className="grid grid-cols-5 border-y border-warm-ivory/10"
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
                  <span className="font-label text-[9px] uppercase tracking-[0.1em] sm:text-[10px] sm:tracking-[0.16em]">
                    {MOBILE_SHORT_NAMES[fragrance.id]}
                  </span>
                  {/* Live 5-Second Auto-Slide Progress Sweep */}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-warm-ivory/10">
                      <span
                        key={`mob-bar-${cycleKey}`}
                        className={`autoslide-bar block h-full w-full bg-gradient-to-r from-[#F6ECD7] via-[#DFB96E] to-[#8E6A34] ${
                          isPaused ? 'autoslide-paused' : ''
                        }`}
                      />
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Mobile Active Title + Story + 3-Note Chord + Inline Volume Toggle */}
          <div className="flex flex-col items-center gap-3 px-1 text-center">
            <h2 className="midnight-gold-text font-display text-[34px] leading-[0.94] font-normal uppercase tracking-[-0.02em] sm:text-[52px]">
              {activeScent.rollerLines[0]} {activeScent.rollerLines[1]}
            </h2>
            <p className="max-w-md font-body text-[15px] leading-snug text-on-surface-variant sm:text-[17px]">
              {activeScent.storyLine1} {activeScent.storyLine2}
            </p>

            {/* Mobile 3-Note Olfactory Chord Grid */}
            <div className="grid w-full max-w-md grid-cols-3 border-y border-warm-ivory/12 py-2.5">
              {activeScent.notesLine.split(' • ').map((note, noteIdx) => (
                <div
                  key={note}
                  className={`flex flex-col items-center gap-0.5 px-1.5 sm:px-2 ${
                    noteIdx < 2 ? 'border-r border-warm-ivory/12' : ''
                  }`}
                >
                  <span className="font-label text-[8px] uppercase tracking-[0.2em] text-champagne-gold/80 sm:tracking-[0.22em]">
                    {noteIdx === 0 ? 'TOP' : noteIdx === 1 ? 'HEART' : 'BASE'}
                  </span>
                  <span className="font-label text-[9px] uppercase tracking-[0.08em] text-warm-ivory/90 sm:tracking-[0.12em]">
                    {note}
                  </span>
                </div>
              ))}
            </div>

            {/* Mobile 50ML / 100ML Full-Width LKR Volume Toggle + Thumb Prev/Next */}
            <div className="mt-1 flex w-full max-w-md flex-col gap-2.5">
              <div
                className="grid w-full grid-cols-2 divide-x divide-warm-ivory/15 border border-warm-ivory/15"
                role="group"
                aria-label="Flacon volume"
              >
                {([50, 100] as FlaconSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    aria-pressed={selectedSize === sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`min-h-[44px] cursor-pointer px-2 py-2 font-label text-[10px] uppercase tracking-[0.14em] tabular-nums transition-colors ${
                      selectedSize === sz
                        ? 'bg-warm-ivory/12 text-champagne-gold'
                        : 'text-warm-ivory/50'
                    }`}
                  >
                    {sz}ML · {formatLkr(activeScent.prices[sz])}
                  </button>
                ))}
              </div>

              <div className="grid w-full grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-label="Previous fragrance"
                  onClick={() => selectIndex(activeIndex - 1)}
                  className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border border-warm-ivory/15 bg-transparent font-label text-[10px] uppercase tracking-[0.2em] text-warm-ivory/85 active:border-champagne-gold active:text-champagne-gold"
                >
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    west
                  </span>
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  aria-label="Next fragrance"
                  onClick={() => selectIndex(activeIndex + 1)}
                  className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border border-warm-ivory/15 bg-transparent font-label text-[10px] uppercase tracking-[0.2em] text-warm-ivory/85 active:border-champagne-gold active:text-champagne-gold"
                >
                  <span>Next</span>
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    east
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* DESKTOP (>= 1024px): Full Right-Aligned Editorial & Olfactory Composition */}
        <div className="hidden flex-col items-end justify-center pr-2 text-right lg:col-span-5 lg:flex">
          {/* Live 5-Second Auto-Slide Progress Rail & Index */}
          <div className="mb-4 flex items-center gap-4">
            <span className="font-label text-[9px] uppercase tracking-[0.28em] text-warm-ivory/45">
              {isPaused ? 'HELD' : 'AUTO · 05S'}
            </span>
            <div className="h-px w-24 overflow-hidden bg-warm-ivory/15">
              <div
                key={`desk-bar-${cycleKey}`}
                className={`autoslide-bar h-full w-full bg-gradient-to-r from-[#F6ECD7] via-[#DFB96E] to-[#8E6A34] ${
                  isPaused ? 'autoslide-paused' : ''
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
                  <h2 className="midnight-gold-text font-display text-[84px] leading-[0.88] font-normal uppercase tracking-[-0.02em] xl:text-[102px]">
                    {fragrance.rollerLines[0]}
                    <br />
                    {fragrance.rollerLines[1]}
                  </h2>
                </div>
              ))}
            </div>
          </div>

          {/* Poetic Fragrance Narrative */}
          <p className="mt-4 max-w-[440px] font-body text-[15px] leading-[1.65] text-on-surface-variant text-pretty xl:text-[16px]">
            {activeScent.storyLine1} {activeScent.storyLine2}
          </p>

          {/* 3-Column Hairline Olfactory Chord Strip */}
          <div className="mt-6 grid w-full max-w-[460px] grid-cols-3 border-y border-warm-ivory/12 py-3.5 text-right">
            {activeScent.notesLine.split(' • ').map((note, noteIdx) => (
              <div
                key={note}
                className={`flex flex-col items-end gap-1 ${
                  noteIdx < 2 ? 'border-r border-warm-ivory/12 pr-3' : 'pl-3'
                } ${noteIdx === 1 ? 'pl-3' : ''}`}
              >
                <span className="font-label text-[9px] uppercase tracking-[0.26em] text-champagne-gold/85">
                  {noteIdx === 0 ? 'TOP' : noteIdx === 1 ? 'HEART' : 'BASE'}
                </span>
                <span className="font-body text-[13px] leading-snug text-warm-ivory/90">
                  {note
                    .toLowerCase()
                    .replace(/\b\w/g, (ch) => ch.toUpperCase())}
                </span>
              </div>
            ))}
          </div>

          {/* Price + Interactive 50ML / 100ML Volume Selector + Prev/Next Controls */}
          <div className="mt-6 flex w-full max-w-[460px] items-center justify-end gap-5">
            <div className="flex items-baseline gap-2">
              <span className="font-label text-[9px] uppercase tracking-[0.24em] text-warm-ivory/45">
                FLACON
              </span>
              <span className="font-display text-[26px] leading-none text-warm-ivory tabular-nums xl:text-[30px]">
                {formatLkr(activeScent.prices[selectedSize])}
              </span>
            </div>

            <div
              className="inline-flex items-center border border-warm-ivory/15"
              role="group"
              aria-label="Flacon volume"
            >
              {([50, 100] as FlaconSize[]).map((sz, i) => (
                <div key={sz} className="flex items-center">
                  {i > 0 && (
                    <span
                      aria-hidden="true"
                      className="h-4 w-px bg-warm-ivory/15"
                    />
                  )}
                  <button
                    type="button"
                    aria-pressed={selectedSize === sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`min-h-[38px] cursor-pointer px-3.5 font-label text-[10px] uppercase tracking-[0.22em] transition-colors duration-200 ${
                      selectedSize === sz
                        ? 'bg-warm-ivory/12 text-champagne-gold'
                        : 'text-warm-ivory/50 hover:text-warm-ivory'
                    }`}
                  >
                    {sz} ML
                  </button>
                </div>
              ))}
            </div>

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
          </div>
        </div>
      </div>
    </section>
  )
}
