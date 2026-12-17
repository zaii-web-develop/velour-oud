import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  ALL_FRAGRANCES,
  formatLkr,
  type FlaconSize,
  type Fragrance,
  type OlfactoryFamily,
  type ScentId,
} from '../data/catalog'

interface ProductGridSectionProps {
  onAcquire: (scentId: ScentId, size: FlaconSize, qty: number) => void
}

type FamilyFilter = 'all' | OlfactoryFamily

const FAMILY_TABS: Array<{ id: FamilyFilter; label: string }> = [
  { id: 'all', label: 'All Extraits' },
  { id: 'oud', label: 'Oud & Wood' },
  { id: 'amber', label: 'Amber & Spice' },
  { id: 'floral', label: 'Floral & Fresh' },
]

function formatTitleCase(text: string): string {
  return text.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase())
}

function formatNotesPreview(notesLine: string): string {
  return notesLine
    .split(' • ')
    .map((part) => formatTitleCase(part))
    .join(' · ')
}

export function ProductGridSection({ onAcquire }: ProductGridSectionProps) {
  const [activeFamily, setActiveFamily] = useState<FamilyFilter>('all')
  const [activeProduct, setActiveProduct] = useState<Fragrance | null>(null)
  const [modalSize, setModalSize] = useState<FlaconSize>(50)
  const [modalQty, setModalQty] = useState(1)
  const [showVolumeGuide, setShowVolumeGuide] = useState(false)

  const modalBackdropRef = useRef<HTMLDivElement | null>(null)
  const modalPanelRef = useRef<HTMLDivElement | null>(null)

  const visibleProducts = useMemo(() => {
    if (activeFamily === 'all') return ALL_FRAGRANCES
    return ALL_FRAGRANCES.filter((item) => item.family === activeFamily)
  }, [activeFamily])

  const openProductModal = (scent: Fragrance) => {
    setModalSize(50)
    setModalQty(1)
    setShowVolumeGuide(false)
    setActiveProduct(scent)
  }

  const closeProductModal = () => {
    setActiveProduct(null)
  }

  // Escape key close + smooth GSAP reveal for product detail modal
  useEffect(() => {
    if (!activeProduct) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeProductModal()
    }
    window.addEventListener('keydown', onKeyDown)

    const backdropEl = modalBackdropRef.current
    const panelEl = modalPanelRef.current
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    let ctx: gsap.Context | null = null
    if (backdropEl && panelEl && !prefersReduced) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          backdropEl,
          { opacity: 0 },
          { opacity: 1, duration: 0.25, ease: 'power3.out' }
        )
        gsap.fromTo(
          panelEl,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, ease: 'power4.out' }
        )
      }, modalBackdropRef)
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      ctx?.revert()
    }
  }, [activeProduct])

  const handleAddToCart = () => {
    if (!activeProduct) return
    const scentId = activeProduct.id
    const size = modalSize
    const qty = modalQty
    closeProductModal()
    onAcquire(scentId, size, qty)
  }

  const unitPrice = activeProduct ? activeProduct.prices[modalSize] : 0
  const totalPrice = unitPrice * modalQty
  const kokoInstallment = Math.round(unitPrice / 3)

  return (
    <section
      id="chapter-products"
      data-chapter-id="chapter-products"
      aria-label="Velour Oud All Fragrances Product Grid"
      className="hairline-t relative overflow-hidden bg-[#090909] px-5 py-20 text-warm-ivory md:px-12 md:py-28"
    >
      <div className="relative z-10 mx-auto max-w-[1320px]">
        {/* Simple Editorial Header + Minimal Filter Tabs */}
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-champagne-gold/12 pb-8 md:mb-20 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-2.5">
            <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-champagne-gold">
              All Fragrances
            </span>
            <h2 className="midnight-gold-text font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[0.98] font-normal tracking-[-0.02em]">
              The Extrait Gallery
            </h2>
          </div>

          {/* Simple Hairline Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter fragrances by family"
            className="-mx-5 flex flex-nowrap items-center gap-6 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:flex-wrap sm:gap-7 sm:px-0"
          >
            {FAMILY_TABS.map((tab) => {
              const isActive = activeFamily === tab.id
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFamily(tab.id)}
                  className={`relative flex min-h-[40px] shrink-0 cursor-pointer items-center pb-2 font-body text-xs font-medium uppercase tracking-[0.14em] transition-colors sm:min-h-0 ${
                    isActive
                      ? 'text-brushed-gold'
                      : 'text-[#D2C4A8]/75 hover:text-warm-ivory'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-px bg-brushed-gold transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              )
            })}
          </div>
        </div>

        {/* Frameless, Box-Free Luxury 3-Column Product Gallery */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-12 lg:gap-y-20">
          {visibleProducts.map((scent) => (
            <article
              key={scent.id}
              onClick={() => openProductModal(scent)}
              className="group flex cursor-pointer flex-col items-center text-center"
            >
              {/* Pure Frameless Bottle Stage (Zero Background Boxes) */}
              <div className="relative flex h-[240px] w-full items-center justify-center sm:h-[310px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-44 w-44 rounded-full opacity-45 blur-3xl transition-all duration-700 group-hover:scale-115 group-hover:opacity-75"
                  style={{
                    background: `radial-gradient(circle, ${scent.auraHex} 0%, rgba(212, 174, 98, 0.14) 48%, transparent 74%)`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-4 h-4 w-32 rounded-full bg-black/80 blur-xl transition-transform duration-500 group-hover:scale-90"
                />
                <img
                  src={scent.bottleCutout}
                  alt={`${scent.name} — ${scent.concentration}`}
                  loading="lazy"
                  decoding="async"
                  style={
                    scent.imageFilter
                      ? { filter: scent.imageFilter }
                      : undefined
                  }
                  className={`relative z-10 h-[84%] w-auto max-w-[74%] select-none object-contain drop-shadow-[0_24px_34px_rgba(0,0,0,0.75)] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.04] ${
                    scent.featherEdges ? 'flacon-edge-clean' : ''
                  }`}
                />
              </div>

              {/* Clean Typographic Info Below Bottle */}
              <div className="flex w-full max-w-[300px] flex-col items-center gap-1.5 pt-4">
                <span className="font-body text-[11px] font-medium uppercase tracking-[0.16em] text-champagne-gold">
                  {scent.concentration}
                </span>
                <h3 className="font-body text-xl font-semibold tracking-[-0.01em] text-warm-ivory transition-colors group-hover:text-gold-bright">
                  {scent.name}
                </h3>
                <p className="font-body text-[13px] leading-relaxed text-[#D8CBB3]">
                  {formatNotesPreview(scent.notesLine)}
                </p>
                <span className="pt-1 font-body text-[15px] font-semibold tabular-nums text-brushed-gold">
                  {formatLkr(scent.prices[50])}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    openProductModal(scent)
                  }}
                  className="studio-link mt-2 inline-flex min-h-[40px] cursor-pointer items-center gap-2 font-body text-xs font-medium uppercase tracking-[0.16em] text-warm-ivory transition-colors group-hover:text-brushed-gold sm:min-h-0"
                >
                  <span>View Fragrance</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Atelier Product Detail Modal */}
      {activeProduct && (
        <div
          ref={modalBackdropRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={(e) => {
            if (e.target === modalBackdropRef.current) closeProductModal()
          }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/88 p-2.5 backdrop-blur-md sm:p-5 md:p-8"
        >
          <div
            ref={modalPanelRef}
            className="relative grid max-h-[92svh] w-full max-w-[940px] grid-cols-1 items-start gap-6 overflow-y-auto rounded-2xl border border-champagne-gold/25 bg-[#0D0C0A] p-5 font-body shadow-[0_32px_90px_rgba(0,0,0,0.85)] safe-bottom sm:p-8 md:grid-cols-12 md:gap-9 md:p-10"
          >
            {/* Close Button */}
            <button
              type="button"
              aria-label="Close product details"
              onClick={closeProductModal}
              className="absolute top-3.5 right-3.5 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#E5D9C0] transition-colors duration-200 hover:bg-champagne-gold/15 hover:text-warm-ivory sm:top-5 sm:right-5"
            >
              <span className="font-body text-2xl leading-none font-normal">×</span>
            </button>

            {/* Left Column: Floating Bottle & Fragrance Title */}
            <div className="relative flex flex-col items-center justify-center pt-2 text-center md:sticky md:top-0 md:col-span-5 md:py-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-all duration-700"
                style={{
                  background: `radial-gradient(circle, rgba(212, 174, 98, 0.24) 0%, ${activeProduct.auraHex} 45%, transparent 76%)`,
                }}
              />

              <span className="relative z-10 font-body text-xs font-medium uppercase tracking-[0.14em] text-brushed-gold">
                {activeProduct.concentration} · {activeProduct.origin}
              </span>

              <h3
                id="product-modal-title"
                className="relative z-10 mt-1.5 font-body text-2xl font-semibold tracking-[-0.02em] text-warm-ivory sm:text-3xl"
              >
                {activeProduct.name}
              </h3>

              <img
                src={activeProduct.bottleCutout}
                alt={`${activeProduct.name} luxury perfume bottle`}
                style={
                  activeProduct.imageFilter
                    ? { filter: activeProduct.imageFilter }
                    : undefined
                }
                className={`relative z-10 my-4 h-[195px] w-auto object-contain drop-shadow-[0_28px_42px_rgba(0,0,0,0.88)] transition-transform duration-500 sm:my-6 sm:h-[290px] md:h-[330px] ${
                  activeProduct.featherEdges ? 'flacon-edge-clean' : ''
                }`}
              />

              <p className="relative z-10 font-body text-[13px] font-medium text-[#E5D9C0]">
                {formatNotesPreview(activeProduct.notesLine)}
              </p>
            </div>

            {/* Right Column: Clean Readable Product Details & Selection Panel */}
            <div className="flex flex-col gap-5 md:col-span-7">
              {/* 1. Price + Koko 3x Installment + Stock Status */}
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-b border-champagne-gold/18 pb-4 pr-8">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-body text-2xl font-bold tracking-tight tabular-nums text-warm-ivory sm:text-[28px]">
                    {formatLkr(unitPrice)}
                  </span>
                  <span className="rounded-full border border-champagne-gold/25 bg-[#171510] px-3.5 py-1 font-body text-[13px] text-[#E5D9C0]">
                    or 3 ×{' '}
                    <strong className="font-semibold tabular-nums text-warm-ivory">
                      {formatLkr(kokoInstallment)}
                    </strong>{' '}
                    with Koko
                  </span>
                </div>

                <span className="inline-flex items-center gap-2 font-body text-[13px] font-medium text-[#E5D9C0]">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-emerald-400"
                  />
                  <span>In Stock · Colombo Atelier</span>
                </span>
              </div>

              {/* 2. Editorial Quote + Description + 3 Spec Highlights */}
              <div className="flex flex-col gap-4">
                <div className="border-l-2 border-brushed-gold/75 pl-4">
                  <p className="font-body text-[15px] font-medium leading-relaxed text-warm-ivory sm:text-base">
                    &ldquo;{activeProduct.storyLine1}&rdquo;
                  </p>
                  <p className="mt-2 font-body text-sm leading-relaxed text-[#E2D6BE]">
                    {activeProduct.storyLine2} Hand-blended in small numbered
                    batches for enduring tropical wear and refined evening
                    projection.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-0.5 font-body text-[13px] font-medium text-warm-ivory">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/22 bg-[#16140F] px-3.5 py-1.5">
                    <span className="text-brushed-gold" aria-hidden="true">
                      ✦
                    </span>
                    <span>
                      {activeProduct.concentration} · {activeProduct.sillage}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/22 bg-[#16140F] px-3.5 py-1.5">
                    <span className="text-brushed-gold" aria-hidden="true">
                      ✧
                    </span>
                    <span>Hand-Numbered Flacon</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/22 bg-[#16140F] px-3.5 py-1.5">
                    <span className="text-brushed-gold" aria-hidden="true">
                      ❖
                    </span>
                    <span>Free 2ML Discovery Vial</span>
                  </span>
                </div>
              </div>

              {/* 3. Fragrance Presentation & Sillage Specification Card */}
              <div className="rounded-xl border border-champagne-gold/20 bg-[#14120E] p-4">
                <div className="grid grid-cols-1 gap-4 pb-3.5 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-champagne-gold/22 bg-[#1C1912] text-brushed-gold"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        className="h-4 w-4"
                      >
                        <circle cx="12" cy="12" r="8" />
                        <circle cx="9.5" cy="10" r="1" fill="currentColor" />
                        <circle cx="14.5" cy="10" r="1" fill="currentColor" />
                        <circle cx="12" cy="14.5" r="1" fill="currentColor" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <span className="block font-body text-[11px] font-semibold uppercase tracking-[0.12em] text-champagne-gold">
                        PRESENTATION
                      </span>
                      <span className="block truncate font-body text-sm font-semibold text-warm-ivory">
                        Colombo Atelier Coffret
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-champagne-gold/22 bg-[#1C1912] text-brushed-gold"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        className="h-4 w-4"
                      >
                        <path d="M4 9h11a2.5 2.5 0 1 0-2.5-2.5" />
                        <path d="M4 13h15a2.5 2.5 0 1 1-2.5 2.5" />
                        <path d="M4 17h7" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <span className="block font-body text-[11px] font-semibold uppercase tracking-[0.12em] text-champagne-gold">
                        SILLAGE &amp; FINISH
                      </span>
                      <span className="block truncate font-body text-sm font-semibold text-warm-ivory">
                        {activeProduct.sillage} · {activeProduct.concentration}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-champagne-gold/15 pt-3 font-body text-[13px] text-[#E2D6BE]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-4 w-4 shrink-0 text-brushed-gold"
                    aria-hidden="true"
                  >
                    <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
                    <path d="M12 12 4 7.5M12 12l8-4.5M12 12v9" />
                  </svg>
                  <span>
                    Includes{' '}
                    <strong className="font-semibold text-warm-ivory">
                      {modalSize}ML Extrait Flacon + Matching 2ML Vial + Colombo
                      Atelier Box
                    </strong>
                  </span>
                </div>
              </div>

              {/* 4. Select Flacon Size Card (with Volume Guide Disclosure) */}
              <div className="rounded-xl border border-champagne-gold/20 bg-[#14120E] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-warm-ivory">
                      SELECT FLACON SIZE
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowVolumeGuide((v) => !v)}
                      className="cursor-pointer border-b border-brushed-gold/60 pb-0.5 font-body text-[13px] font-medium text-brushed-gold transition-colors hover:text-gold-bright"
                    >
                      {showVolumeGuide ? 'Hide Guide' : 'Volume Guide'}
                    </button>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/25 bg-[#1C1912] px-3 py-1 font-body text-[13px] font-medium text-warm-ivory">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-brushed-gold"
                    />
                    <span>Selected: {modalSize} ML</span>
                  </span>
                </div>

                {showVolumeGuide && (
                  <div className="mb-3 grid grid-cols-1 gap-2 border-y border-champagne-gold/15 py-2.5 font-body text-[13px] text-[#E2D6BE] sm:grid-cols-2">
                    <div>
                      <strong className="font-semibold text-warm-ivory">
                        50 ML
                      </strong>{' '}
                      — ~750 sprays (4–6 months daily wear)
                    </div>
                    <div>
                      <strong className="font-semibold text-warm-ivory">
                        100 ML
                      </strong>{' '}
                      — ~1,500 sprays (9–12 months signature wear)
                    </div>
                  </div>
                )}

                <div
                  role="group"
                  aria-label="Select flacon size"
                  className="grid grid-cols-2 gap-3"
                >
                  {([50, 100] as FlaconSize[]).map((sz) => {
                    const isSelected = modalSize === sz
                    return (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setModalSize(sz)}
                        className={`flex min-h-[54px] cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 transition-all duration-200 ${
                          isSelected
                            ? 'border-2 border-brushed-gold bg-[#090909] text-warm-ivory shadow-[0_0_0_2px_rgba(223,185,110,0.22)]'
                            : 'border border-champagne-gold/22 bg-[#1A1812] text-[#E2D6BE] hover:border-champagne-gold/50 hover:text-warm-ivory'
                        }`}
                      >
                        <span className="font-body text-sm font-semibold tracking-[0.04em]">
                          {sz} ML
                        </span>
                        <span className="font-body text-sm font-semibold tabular-nums text-brushed-gold">
                          {formatLkr(activeProduct.prices[sz])}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 5. Bottom Capsule Quantity Stepper + Full-Width Add to Bag CTA */}
              <div className="flex items-stretch gap-3 pt-1">
                <div className="flex min-h-[54px] min-w-[120px] items-center justify-between rounded-full border border-champagne-gold/30 bg-[#14120E] px-2">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    className="flex h-10 w-9 cursor-pointer items-center justify-center rounded-full font-body text-lg font-medium text-[#E5D9C0] transition-colors hover:text-warm-ivory"
                  >
                    −
                  </button>
                  <span className="font-body text-[15px] font-semibold tabular-nums text-warm-ivory">
                    {modalQty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setModalQty((q) => Math.min(10, q + 1))}
                    className="flex h-10 w-9 cursor-pointer items-center justify-center rounded-full font-body text-lg font-medium text-[#E5D9C0] transition-colors hover:text-warm-ivory"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex min-h-[54px] flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#F6ECD7] via-[#DFB96E] to-[#B68C41] px-6 py-3.5 font-body text-sm font-bold uppercase tracking-[0.12em] text-[#090909] shadow-[0_12px_32px_rgba(212,174,98,0.24)] transition-all duration-300 hover:brightness-105"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M6 8h12l-1 12H7L6 8Z" />
                    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                  </svg>
                  <span className="whitespace-nowrap">
                    ADD TO BAG · {formatLkr(totalPrice)}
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
