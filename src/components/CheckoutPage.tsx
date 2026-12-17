import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ALL_FRAGRANCES,
  CATALOG,
  WHATSAPP_URL,
  formatLkr,
  type BagItem,
  type FlaconSize,
  type ScentId,
} from '../data/catalog'

interface CheckoutPageProps {
  items: BagItem[]
  onBackHome: (chapterId?: string) => void
  onChangeSize: (uid: string, size: FlaconSize) => void
  onChangeQty: (uid: string, delta: number) => void
  onChangeEngraving: (uid: string, engraving: string) => void
  onRemoveItem: (uid: string) => void
  onClearItems: (uids: string[]) => void
  onAddQuickItem: (scentId: ScentId, size?: FlaconSize) => void
  onCompleteOrder: (orderedUids: string[]) => void
}

const PROMO_CODES: Record<string, { rate: number; label: string }> = {
  VELOUR10: { rate: 0.1, label: '10% Atelier Privilege' },
  MIDNIGHT15: { rate: 0.15, label: '15% Midnight Gold' },
  ZAII20: { rate: 0.2, label: '20% ZAII VIP' },
}

type PaymentRail = 'card' | 'apple-pay' | 'concierge'

export function CheckoutPage({
  items,
  onBackHome,
  onChangeSize,
  onChangeQty,
  onChangeEngraving,
  onRemoveItem,
  onClearItems,
  onAddQuickItem,
  onCompleteOrder,
}: CheckoutPageProps) {
  const [deselectedIds, setDeselectedIds] = useState<string[]>([])
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null)
  const [promoFeedback, setPromoFeedback] = useState('')

  // Step flow within the separate checkout page: 'cart' -> 'details' -> 'confirmed'
  const [step, setStep] = useState<'cart' | 'details' | 'confirmed'>('cart')
  const [paymentRail, setPaymentRail] = useState<PaymentRail>('card')

  // Client shipping & billing form state
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('Sri Lanka')
  const [cardLastFour, setCardLastFour] = useState('')
  const [orderRef, setOrderRef] = useState('')
  const [confirmedSummary, setConfirmedSummary] = useState<{
    items: BagItem[]
    finalTotal: number
  } | null>(null)

  // Always start at top of the separate checkout page
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [step])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) => {
      const scent = CATALOG[item.scentId]
      return (
        scent.name.toLowerCase().includes(q) ||
        scent.notesLine.toLowerCase().includes(q) ||
        scent.concentration.toLowerCase().includes(q) ||
        `${item.size}ml`.includes(q)
      )
    })
  }, [items, searchQuery])

  const selectedItems = useMemo(
    () => items.filter((item) => !deselectedIds.includes(item.uid)),
    [items, deselectedIds]
  )

  const selectedIds = useMemo(
    () => selectedItems.map((item) => item.uid),
    [selectedItems]
  )

  const allSelected =
    items.length > 0 && selectedItems.length === items.length

  const selectedUnitCount = selectedItems.reduce(
    (sum, item) => sum + item.qty,
    0
  )
  const totalCartUnits = items.reduce((sum, item) => sum + item.qty, 0)

  const subtotal = selectedItems.reduce(
    (sum, item) => sum + CATALOG[item.scentId].prices[item.size] * item.qty,
    0
  )
  const deliveryFee =
    selectedItems.length === 0 || subtotal >= 35000 ? 0 : 650
  const taxAmount = Math.round(subtotal * 0.05)
  const promoRate = appliedPromo ? (PROMO_CODES[appliedPromo]?.rate ?? 0) : 0
  const discountAmount = Math.round(subtotal * promoRate)
  const finalPayment = Math.max(
    0,
    Math.round(subtotal + deliveryFee + taxAmount - discountAmount)
  )

  const toggleSelectAll = () => {
    if (allSelected) {
      setDeselectedIds(items.map((item) => item.uid))
    } else {
      setDeselectedIds([])
    }
  }

  const toggleSelectItem = (uid: string) => {
    setDeselectedIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    )
  }

  const toggleSaveItem = (uid: string) => {
    setSavedIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    )
  }

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault()
    const normalized = promoInput.trim().toUpperCase()
    if (!normalized) {
      setPromoFeedback('Enter VELOUR10 or MIDNIGHT15 for atelier privilege.')
      return
    }
    if (PROMO_CODES[normalized]) {
      setAppliedPromo(normalized)
      setPromoFeedback(`Applied · ${PROMO_CODES[normalized].label}`)
    } else {
      setAppliedPromo(null)
      setPromoFeedback('Code not recognized. Try VELOUR10 or MIDNIGHT15.')
    }
  }

  const handleEnterDetails = () => {
    if (selectedItems.length === 0) return
    setStep('details')
  }

  const handleConfirmOrder = (e: FormEvent) => {
    e.preventDefault()
    if (selectedItems.length === 0) return
    const code = `VO-${Math.floor(100000 + Math.random() * 900000)}`
    setOrderRef(code)
    setConfirmedSummary({
      items: selectedItems,
      finalTotal: finalPayment,
    })
    onCompleteOrder(selectedItems.map((i) => i.uid))
    setStep('confirmed')
  }

  // Complementary fragrances not currently in cart for quick addition
  const suggestedFragrances = useMemo(() => {
    const inCartScents = new Set(items.map((i) => i.scentId))
    const missing = ALL_FRAGRANCES.filter((f) => !inCartScents.has(f.id))
    return missing.length > 0 ? missing.slice(0, 3) : ALL_FRAGRANCES.slice(0, 3)
  }, [items])

  return (
    <div className="min-h-screen bg-[#080808] text-warm-ivory selection:bg-brushed-gold selection:text-obsidian">
      {/* Midnight Gold Subtle Diagonal Ambient Blooms */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 38% at 96% 4%, rgba(212, 174, 98, 0.09) 0%, transparent 64%), radial-gradient(ellipse 42% 36% at 4% 96%, rgba(142, 106, 52, 0.08) 0%, transparent 66%)',
        }}
      />

      {/* 1. TOP GLOBAL ANNOUNCEMENT BAR */}
      <div className="relative z-20 border-b border-champagne-gold/15 bg-[#040404] px-4 py-2.5 text-center">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D8CBB3] transition-colors hover:text-brushed-gold"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-brushed-gold" />
          <span>
            Complimentary islandwide courier across Colombo, Kandy, Galle &amp;
            Sri Lanka ↗
          </span>
        </a>
      </div>

      {/* 2. DEDICATED STANDALONE CHECKOUT HEADER */}
      <header className="relative z-20 border-b border-champagne-gold/12 bg-[#090909]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 md:gap-4 md:px-10 md:py-4">
          {/* Left: Region + Search (moves to clean Row 2 on phones, stays Left on md+) */}
          <div className="order-3 flex w-full items-center gap-4 md:order-none md:w-auto">
            <span className="hidden items-center font-mono text-[10px] uppercase tracking-[0.18em] text-[#BFAF92]/75 sm:inline-flex">
              LK · LKR
            </span>

            <label className="relative flex w-full items-center md:w-auto">
              <span className="sr-only">Search items in cart</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="pointer-events-none absolute left-0 h-3.5 w-3.5 text-[#BFAF92]/60"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search extrait, notes..."
                className="h-10 w-full border-b border-champagne-gold/20 bg-transparent pr-2 pl-6 font-body text-xs text-warm-ivory placeholder:text-[#BFAF92]/45 transition-colors focus:border-brushed-gold focus:outline-none md:h-9 md:w-56"
              />
            </label>
          </div>

          {/* Center: Sculptural Brand Wordmark (returns to Home) */}
          <button
            type="button"
            onClick={() => onBackHome()}
            className="order-1 cursor-pointer font-display text-xl font-normal tracking-[0.16em] text-warm-ivory transition-colors hover:text-brushed-gold md:order-none md:text-[26px] md:tracking-[0.22em]"
          >
            VELOUR OUD
          </button>

          {/* Right: Saved / Cart Counter */}
          <div className="order-2 flex items-center gap-3.5 md:order-none md:gap-5">
            <span className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#BFAF92]/80 md:inline-flex">
              <svg
                viewBox="0 0 24 24"
                fill={savedIds.length > 0 ? '#DFB96E' : 'none'}
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-3.5 w-3.5 text-brushed-gold"
                aria-hidden="true"
              >
                <path d="M12 21s-7-4.4-9.2-8.4C1.2 9.4 2.8 5.5 6.4 5c2.1-.3 4 .8 5.6 2.7C13.6 5.8 15.5 4.7 17.6 5c3.6.5 5.2 4.4 3.6 7.6C19 16.6 12 21 12 21Z" />
              </svg>
              SAVED ({savedIds.length})
            </span>

            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-warm-ivory">
              <span>CART</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center bg-brushed-gold px-1.5 font-mono text-[10px] font-semibold tabular-nums text-obsidian">
                {totalCartUnits}
              </span>
            </span>
          </div>
        </div>
      </header>

      {/* 3. BREADCRUMB & CHAPTER NAVIGATION STRIP */}
      <div className="relative z-20 border-b border-champagne-gold/10 bg-[#080808]">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 md:px-10">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em]"
          >
            <button
              type="button"
              onClick={() => onBackHome()}
              className="cursor-pointer text-[#BFAF92]/65 transition-colors hover:text-brushed-gold"
            >
              HOME
            </button>
            <span className="text-champagne-gold/35">/</span>
            <button
              type="button"
              onClick={() => setStep('cart')}
              className={`cursor-pointer transition-colors ${
                step === 'cart'
                  ? 'text-warm-ivory'
                  : 'text-[#BFAF92]/65 hover:text-brushed-gold'
              }`}
            >
              CHECKOUT
            </button>
            {step === 'details' && (
              <>
                <span className="text-champagne-gold/35">/</span>
                <span className="text-brushed-gold">DELIVERY &amp; PAYMENT</span>
              </>
            )}
            {step === 'confirmed' && (
              <>
                <span className="text-champagne-gold/35">/</span>
                <span className="text-brushed-gold">CONFIRMED</span>
              </>
            )}
          </nav>

          {/* Center-Right Quick Atelier Navigation Bar (Clean Unboxed Links) */}
          <div className="hidden items-center gap-6 font-body text-xs text-[#BFAF92]/80 md:flex">
            <button
              type="button"
              onClick={() => onBackHome('chapter-02')}
              className="cursor-pointer transition-colors hover:text-warm-ivory"
            >
              Collection
            </button>
            <button
              type="button"
              onClick={() => onBackHome('chapter-03')}
              className="cursor-pointer transition-colors hover:text-warm-ivory"
            >
              Archive
            </button>
            <button
              type="button"
              onClick={() => onBackHome('chapter-04')}
              className="cursor-pointer transition-colors hover:text-warm-ivory"
            >
              Reserve
            </button>
            <button
              type="button"
              onClick={() => onBackHome('chapter-products')}
              className="cursor-pointer transition-colors hover:text-warm-ivory"
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => onBackHome('chapter-01')}
              className="cursor-pointer transition-colors hover:text-warm-ivory"
            >
              Story
            </button>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brushed-gold transition-colors hover:text-gold-bright"
            >
              Concierge
            </a>
          </div>

          <button
            type="button"
            onClick={() => onBackHome()}
            className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFAF92]/70 transition-colors hover:text-brushed-gold"
          >
            ← Continue Exploring
          </button>
        </div>
      </div>

      {/* 4. MAIN CHECKOUT WORKSPACE */}
      <main
        className={`relative z-10 mx-auto max-w-[1380px] px-4 py-8 md:px-10 md:py-14 ${
          step === 'cart' && items.length > 0 ? 'pb-28 lg:pb-14' : ''
        }`}
      >
        {step === 'confirmed' && confirmedSummary ? (
          /* STEP 3: ORDER CONFIRMATION RECEIPT */
          <section className="mx-auto max-w-2xl border border-champagne-gold/22 bg-[#0E0D0A] p-8 md:p-12">
            <div className="flex flex-col gap-3 border-b border-champagne-gold/15 pb-7">
              <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-brushed-gold">
                PRIVATE COMMISSION CONFIRMED · {orderRef}
              </span>
              <h1 className="midnight-gold-text font-display text-4xl font-normal tracking-tight md:text-5xl">
                Thank you{fullName ? `, ${fullName.split(' ')[0]}` : ''}.
              </h1>
              <p className="font-body text-sm leading-relaxed text-[#BFAF92]/80">
                Your Velour Oud allocation has been queued at our Colombo 07
                atelier for hand-numbered bottling and priority islandwide
                dispatch
                {city ? ` to ${city}, ${country}` : ''}. A confirmation dossier
                has been sent to{' '}
                <span className="text-warm-ivory">{email || 'your email'}</span>.
              </p>
            </div>

            <div className="flex flex-col gap-4 border-b border-champagne-gold/15 py-6">
              {confirmedSummary.items.map((item) => {
                const scent = CATALOG[item.scentId]
                return (
                  <div
                    key={item.uid}
                    className="flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-16 w-14 shrink-0 items-center justify-center border border-champagne-gold/15 bg-[#15130E] p-1.5">
                        <img
                          src={scent.image}
                          alt={scent.name}
                          style={
                            scent.imageFilter
                              ? { filter: scent.imageFilter }
                              : undefined
                          }
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div>
                        <p className="font-display text-xl text-warm-ivory">
                          {scent.name}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#BFAF92]/65">
                          {item.size}ML × {String(item.qty).padStart(2, '0')}
                          {item.engraving
                            ? ` · MONOGRAM: ${item.engraving.toUpperCase()}`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <span className="whitespace-nowrap font-mono text-xs tabular-nums text-warm-ivory">
                      {formatLkr(scent.prices[item.size] * item.qty)}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="flex items-baseline justify-between py-6">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#BFAF92]/70">
                FINAL SETTLEMENT
              </span>
              <span className="font-display text-3xl tabular-nums text-brushed-gold">
                {formatLkr(confirmedSummary.finalTotal)}
              </span>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button
                type="button"
                onClick={() => onBackHome()}
                className="flex-1 cursor-pointer bg-gradient-to-r from-[#F6ECD7] via-[#DFB96E] to-[#B68C41] px-7 py-4 font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-[#090909] transition-all hover:brightness-105"
              >
                RETURN TO VELOUR OUD
              </button>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center border border-champagne-gold/25 bg-[#12100C] px-7 py-4 font-mono text-[11px] uppercase tracking-[0.22em] text-warm-ivory transition-colors hover:border-brushed-gold hover:text-brushed-gold"
              >
                CONCIERGE DISPATCH ↗
              </a>
            </div>
          </section>
        ) : (
          /* TWO-COLUMN CHECKOUT ARCHITECTURE MATCHING THE REFERENCE */
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-0">
            {/* LEFT COLUMN: CARTS LIST (Step 1) OR DELIVERY & PAYMENT FORM (Step 2) */}
            <section className="lg:col-span-7 lg:border-r lg:border-champagne-gold/14 lg:pr-10 xl:col-span-8 xl:pr-12">
              {step === 'cart' ? (
                <>
                  {/* CARTS Header Bar */}
                  <div className="flex items-center justify-between border-b border-champagne-gold/14 pb-5">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={toggleSelectAll}
                        aria-label={
                          allSelected ? 'Deselect all items' : 'Select all items'
                        }
                        className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border transition-all sm:h-5 sm:w-5 ${
                          allSelected
                            ? 'border-brushed-gold bg-brushed-gold text-[#090909]'
                            : 'border-champagne-gold/35 bg-transparent hover:border-brushed-gold'
                        }`}
                      >
                        {allSelected && (
                          <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            className="h-3 w-3"
                            aria-hidden="true"
                          >
                            <path d="M3.5 8.2 6.6 11.2 12.5 5" />
                          </svg>
                        )}
                      </button>

                      <h1 className="flex items-baseline gap-2.5 font-display text-3xl font-normal tracking-[0.06em] text-warm-ivory sm:text-4xl">
                        <span>CARTS</span>
                        <sup className="font-mono text-xs tabular-nums tracking-[0.14em] text-brushed-gold">
                          {String(items.length).padStart(2, '0')}
                        </sup>
                      </h1>
                    </div>

                    {items.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onClearItems(
                            selectedIds.length > 0
                              ? selectedIds
                              : items.map((i) => i.uid)
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E07A5F] transition-colors hover:text-[#FF9B82]"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        >
                          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                        </svg>
                        <span>
                          {selectedIds.length > 0 &&
                          selectedIds.length < items.length
                            ? `DELETE SELECTED (${selectedIds.length})`
                            : 'DELETE ALL'}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Cart Line Items */}
                  {filteredItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-4 border-b border-champagne-gold/12 py-16 text-center">
                      <p className="font-display text-3xl font-light text-warm-ivory">
                        {items.length === 0
                          ? 'Your checkout cart is empty.'
                          : 'No fragrances match your search.'}
                      </p>
                      <p className="max-w-md font-body text-sm text-[#BFAF92]/70">
                        {items.length === 0
                          ? 'Select an extrait below or return to the atelier to curate your flacons.'
                          : 'Clear the search filter to view all selected flacons.'}
                      </p>
                      {items.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="mt-2 cursor-pointer border border-champagne-gold/30 px-6 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-brushed-gold transition-colors hover:border-brushed-gold hover:bg-brushed-gold hover:text-obsidian"
                        >
                          CLEAR SEARCH
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onBackHome('chapter-03')}
                          className="mt-2 cursor-pointer bg-gradient-to-r from-[#F6ECD7] via-[#DFB96E] to-[#B68C41] px-7 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#090909]"
                        >
                          EXPLORE THE ARCHIVE
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="divide-y divide-champagne-gold/12">
                      {filteredItems.map((item) => {
                        const scent = CATALOG[item.scentId]
                        const isChecked = selectedIds.includes(item.uid)
                        const isSaved = savedIds.includes(item.uid)
                        const lineTotal = scent.prices[item.size] * item.qty

                        return (
                          <article
                            key={item.uid}
                            className={`flex flex-col gap-5 py-6 transition-opacity sm:flex-row sm:items-center ${
                              isChecked ? 'opacity-100' : 'opacity-65'
                            }`}
                          >
                            {/* Left: Check Circle + Product Studio Thumbnail */}
                            <div className="flex items-center gap-4 sm:gap-5">
                              <button
                                type="button"
                                onClick={() => toggleSelectItem(item.uid)}
                                aria-label={
                                  isChecked
                                    ? `Deselect ${scent.name}`
                                    : `Select ${scent.name}`
                                }
                                className={`flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all sm:h-5 sm:w-5 ${
                                  isChecked
                                    ? 'border-brushed-gold bg-brushed-gold text-[#090909]'
                                    : 'border-champagne-gold/35 bg-transparent hover:border-brushed-gold'
                                }`}
                              >
                                {isChecked && (
                                  <svg
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  >
                                    <path d="M3.5 8.2 6.6 11.2 12.5 5" />
                                  </svg>
                                )}
                              </button>

                              <div className="relative flex h-24 w-20 shrink-0 items-center justify-center sm:h-28 sm:w-24">
                                <img
                                  src={scent.image}
                                  alt={scent.name}
                                  style={
                                    scent.imageFilter
                                      ? { filter: scent.imageFilter }
                                      : undefined
                                  }
                                  className={`h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)] ${
                                    scent.featherEdges
                                      ? 'flacon-edge-clean'
                                      : ''
                                  }`}
                                />
                              </div>
                            </div>

                            {/* Center: Concentration, Title, Variant Selectors */}
                            <div className="flex flex-1 flex-col gap-1.5">
                              <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-champagne-gold/85">
                                {scent.concentration}
                              </span>

                              <h2 className="font-display text-2xl font-normal tracking-tight text-warm-ivory">
                                Velour Oud · {scent.name}
                              </h2>

                              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5 font-body text-xs text-[#BFAF92]/75">
                                {/* Size Selector Dropdown */}
                                <label className="inline-flex items-center gap-1.5">
                                  <span className="text-[#BFAF92]/55">
                                    Size :
                                  </span>
                                  <select
                                    aria-label={`Flacon size for ${scent.name}`}
                                    value={item.size}
                                    onChange={(e) =>
                                      onChangeSize(
                                        item.uid,
                                        Number(e.target.value) as FlaconSize
                                      )
                                    }
                                    className="cursor-pointer bg-transparent font-medium text-warm-ivory focus:outline-none"
                                  >
                                    <option
                                      value={50}
                                      className="bg-[#12100C] text-warm-ivory"
                                    >
                                      50 ML
                                    </option>
                                    <option
                                      value={100}
                                      className="bg-[#12100C] text-warm-ivory"
                                    >
                                      100 ML
                                    </option>
                                  </select>
                                </label>

                                {/* Monogram Inline Input */}
                                <label className="inline-flex items-center gap-1.5">
                                  <span className="text-[#BFAF92]/55">
                                    Engraving :
                                  </span>
                                  <input
                                    type="text"
                                    maxLength={12}
                                    value={item.engraving}
                                    onChange={(e) =>
                                      onChangeEngraving(
                                        item.uid,
                                        e.target.value
                                      )
                                    }
                                    placeholder="None"
                                    className="w-24 border-b border-champagne-gold/20 bg-transparent pb-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-brushed-gold placeholder:text-[#BFAF92]/40 focus:border-brushed-gold focus:outline-none"
                                  />
                                </label>
                              </div>
                            </div>

                            {/* Right: Price & Action Controls */}
                            <div className="flex flex-row items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-between sm:self-stretch">
                              <span className="whitespace-nowrap font-mono text-sm font-medium tabular-nums tracking-[0.04em] text-warm-ivory sm:text-base">
                                {formatLkr(lineTotal)}
                              </span>

                              <div className="flex items-center gap-2 sm:gap-3.5">
                                {/* Remove single item */}
                                <button
                                  type="button"
                                  onClick={() => onRemoveItem(item.uid)}
                                  aria-label={`Remove ${scent.name}`}
                                  className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#BFAF92]/55 transition-colors hover:text-[#E07A5F] sm:h-auto sm:w-auto sm:text-[#BFAF92]/50"
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  >
                                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                                  </svg>
                                </button>

                                {/* Save / Wishlist toggle */}
                                <button
                                  type="button"
                                  onClick={() => toggleSaveItem(item.uid)}
                                  aria-label={
                                    isSaved
                                      ? `Remove ${scent.name} from saved`
                                      : `Save ${scent.name}`
                                  }
                                  className={`flex h-9 w-9 cursor-pointer items-center justify-center transition-colors sm:h-auto sm:w-auto ${
                                    isSaved
                                      ? 'text-brushed-gold'
                                      : 'text-[#BFAF92]/55 hover:text-brushed-gold sm:text-[#BFAF92]/50'
                                  }`}
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill={isSaved ? 'currentColor' : 'none'}
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  >
                                    <path d="M12 21s-7-4.4-9.2-8.4C1.2 9.4 2.8 5.5 6.4 5c2.1-.3 4 .8 5.6 2.7C13.6 5.8 15.5 4.7 17.6 5c3.6.5 5.2 4.4 3.6 7.6C19 16.6 12 21 12 21Z" />
                                  </svg>
                                </button>

                                <span
                                  aria-hidden="true"
                                  className="h-3.5 w-px bg-champagne-gold/20"
                                />

                                {/* Quantity Stepper */}
                                <div className="inline-flex items-center gap-0.5 border-b border-champagne-gold/22 px-1 py-0.5 sm:gap-2.5 sm:px-2 sm:py-1">
                                  <button
                                    type="button"
                                    aria-label="Decrease quantity"
                                    onClick={() => onChangeQty(item.uid, -1)}
                                    className="flex h-9 w-8 cursor-pointer items-center justify-center font-mono text-sm text-[#BFAF92]/80 transition-colors hover:text-warm-ivory sm:h-auto sm:w-auto sm:text-xs sm:text-[#BFAF92]/75"
                                  >
                                    −
                                  </button>
                                  <span className="min-w-[20px] text-center font-mono text-xs tabular-nums text-warm-ivory">
                                    {String(item.qty).padStart(2, '0')}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label="Increase quantity"
                                    onClick={() => onChangeQty(item.uid, 1)}
                                    className="flex h-9 w-8 cursor-pointer items-center justify-center font-mono text-sm text-[#BFAF92]/80 transition-colors hover:text-warm-ivory sm:h-auto sm:w-auto sm:text-xs sm:text-[#BFAF92]/75"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  )}

                  {/* Quick-Add Atelier Pairings */}
                  <div className="mt-10 pt-8 border-t border-champagne-gold/12">
                    <div className="mb-5 flex items-baseline justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-champagne-gold">
                        COMPLETE YOUR COFFRET
                      </span>
                      <span className="font-body text-xs text-[#BFAF92]/55">
                        Add another extrait directly to checkout
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                      {suggestedFragrances.map((scent) => (
                        <div
                          key={scent.id}
                          className="flex items-center justify-between gap-3 border-b border-champagne-gold/14 pb-4 transition-colors hover:border-brushed-gold/45"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-14 w-10 shrink-0 items-center justify-center">
                              <img
                                src={scent.image}
                                alt={scent.name}
                                style={
                                  scent.imageFilter
                                    ? { filter: scent.imageFilter }
                                    : undefined
                                }
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-display text-base text-warm-ivory">
                                {scent.name}
                              </p>
                              <p className="font-mono text-[10px] tabular-nums text-[#BFAF92]/70">
                                50ML · {formatLkr(scent.prices[50])}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAddQuickItem(scent.id, 50)}
                            aria-label={`Add ${scent.name} to cart`}
                            className="min-h-[40px] shrink-0 cursor-pointer font-mono text-[10px] uppercase tracking-[0.18em] text-brushed-gold transition-colors hover:text-gold-bright sm:min-h-0"
                          >
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                /* STEP 2: DELIVERY & PAYMENT FORM */
                <form
                  id="checkout-details-form"
                  onSubmit={handleConfirmOrder}
                  className="flex flex-col gap-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-champagne-gold/14 pb-5">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-brushed-gold">
                        STEP 02 · COURIER &amp; SETTLEMENT
                      </span>
                      <h1 className="mt-1 font-display text-3xl font-normal text-warm-ivory sm:text-4xl">
                        Delivery &amp; Payment
                      </h1>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep('cart')}
                      className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.22em] text-[#BFAF92]/75 transition-colors hover:text-brushed-gold"
                    >
                      ← Edit Cart
                    </button>
                  </div>

                  {/* Shipping Information */}
                  <div className="flex flex-col gap-5">
                    <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-champagne-gold">
                      01. RECIPIENT &amp; DESTINATION
                    </h2>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <label className="flex flex-col gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFAF92]/70">
                          Full Name
                        </span>
                        <input
                          required
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Kavindi Perera"
                          className="h-11 border border-champagne-gold/20 bg-[#11100D] px-4 font-body text-sm text-warm-ivory placeholder:text-[#BFAF92]/35 focus:border-brushed-gold focus:outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFAF92]/70">
                          Email Address
                        </span>
                        <input
                          required
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="client@domain.lk"
                          className="h-11 border border-champagne-gold/20 bg-[#11100D] px-4 font-body text-sm text-warm-ivory placeholder:text-[#BFAF92]/35 focus:border-brushed-gold focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <label className="flex flex-col gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFAF92]/70">
                          Mobile / WhatsApp
                        </span>
                        <input
                          required
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+94 77 000 0000"
                          className="h-11 border border-champagne-gold/20 bg-[#11100D] px-4 font-body text-sm text-warm-ivory placeholder:text-[#BFAF92]/35 focus:border-brushed-gold focus:outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFAF92]/70">
                          Country
                        </span>
                        <input
                          required
                          type="text"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="h-11 border border-champagne-gold/20 bg-[#11100D] px-4 font-body text-sm text-warm-ivory placeholder:text-[#BFAF92]/35 focus:border-brushed-gold focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                      <label className="flex flex-col gap-2 sm:col-span-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFAF92]/70">
                          Street Address / Suite
                        </span>
                        <input
                          required
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="No. 42, Flower Road, Colombo 07"
                          className="h-11 border border-champagne-gold/20 bg-[#11100D] px-4 font-body text-sm text-warm-ivory placeholder:text-[#BFAF92]/35 focus:border-brushed-gold focus:outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFAF92]/70">
                          City
                        </span>
                        <input
                          required
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Colombo"
                          className="h-11 border border-champagne-gold/20 bg-[#11100D] px-4 font-body text-sm text-warm-ivory placeholder:text-[#BFAF92]/35 focus:border-brushed-gold focus:outline-none"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Payment Rail Selector */}
                  <div className="flex flex-col gap-5 border-t border-champagne-gold/14 pt-7">
                    <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-champagne-gold">
                      02. PAYMENT METHOD
                    </h2>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {(
                        [
                          {
                            id: 'card',
                            title: 'Credit / Debit Card',
                            sub: 'Visa · Mastercard · Amex',
                          },
                          {
                            id: 'apple-pay',
                            title: 'Express Wallet',
                            sub: 'Apple Pay · PayPal · Stripe',
                          },
                          {
                            id: 'concierge',
                            title: 'Private Concierge',
                            sub: 'Invoice · Bank Wire',
                          },
                        ] as const
                      ).map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setPaymentRail(option.id)}
                          className={`flex cursor-pointer flex-col gap-1 border p-4 text-left transition-all ${
                            paymentRail === option.id
                              ? 'border-brushed-gold bg-brushed-gold/10'
                              : 'border-champagne-gold/16 bg-[#11100D] hover:border-champagne-gold/40'
                          }`}
                        >
                          <span className="font-body text-sm font-medium text-warm-ivory">
                            {option.title}
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.1em] text-[#BFAF92]/65">
                            {option.sub}
                          </span>
                        </button>
                      ))}
                    </div>

                    {paymentRail === 'card' && (
                      <div className="grid grid-cols-1 gap-4 border border-champagne-gold/15 bg-[#0E0D0A] p-5 sm:grid-cols-3">
                        <label className="flex flex-col gap-2 sm:col-span-3">
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFAF92]/70">
                            Card Number
                          </span>
                          <input
                            required
                            type="text"
                            inputMode="numeric"
                            maxLength={19}
                            value={cardLastFour}
                            onChange={(e) => setCardLastFour(e.target.value)}
                            placeholder="4532 •••• •••• 8841"
                            className="h-11 border border-champagne-gold/20 bg-[#14120E] px-4 font-mono text-sm tracking-[0.14em] text-warm-ivory placeholder:text-[#BFAF92]/35 focus:border-brushed-gold focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-2 sm:col-span-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFAF92]/70">
                            Expiry Date
                          </span>
                          <input
                            required
                            type="text"
                            placeholder="MM / YY"
                            maxLength={7}
                            className="h-11 border border-champagne-gold/20 bg-[#14120E] px-4 font-mono text-sm text-warm-ivory placeholder:text-[#BFAF92]/35 focus:border-brushed-gold focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFAF92]/70">
                            CVC
                          </span>
                          <input
                            required
                            type="text"
                            inputMode="numeric"
                            placeholder="842"
                            maxLength={4}
                            className="h-11 border border-champagne-gold/20 bg-[#14120E] px-4 font-mono text-sm text-warm-ivory placeholder:text-[#BFAF92]/35 focus:border-brushed-gold focus:outline-none"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </form>
              )}
            </section>

            {/* RIGHT COLUMN: STICKY SUMMARY PANEL (EXACT REFERENCE STRUCTURE) */}
            <aside className="lg:col-span-5 lg:pl-10 xl:col-span-4 xl:pl-12">
              <div className="sticky top-8 flex flex-col gap-5">
                <h2 className="font-display text-3xl font-normal tracking-[0.06em] text-warm-ivory">
                  SUMMARY
                </h2>

                {/* Clean Unboxed Summary Breakdown */}
                <div className="flex flex-col gap-4 border-y border-champagne-gold/16 py-6">
                  <div className="flex flex-col gap-3 border-b border-champagne-gold/12 pb-4 font-body text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[#BFAF92]/75">Total items</span>
                      <span className="font-mono text-xs font-medium tabular-nums text-warm-ivory">
                        {String(selectedUnitCount).padStart(2, '0')} Items
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#BFAF92]/75">Sub total</span>
                      <span className="font-mono text-xs font-medium tabular-nums text-warm-ivory">
                        {formatLkr(subtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#BFAF92]/75">Est. Delivery</span>
                      <span className="font-mono text-xs font-medium tabular-nums text-warm-ivory">
                        {deliveryFee === 0
                          ? 'LKR 0'
                          : formatLkr(deliveryFee)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border-b border-champagne-gold/12 pb-4 font-body text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[#BFAF92]/75">Taxes (5% VAT)</span>
                      <span className="font-mono text-xs font-medium tabular-nums text-[#E07A5F]">
                        +{formatLkr(taxAmount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#BFAF92]/75">
                        Discount{appliedPromo ? ` (${appliedPromo})` : ''}
                      </span>
                      <span className="font-mono text-xs font-medium tabular-nums text-[#63C18C]">
                        -{formatLkr(discountAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between pt-1">
                    <span className="font-body text-sm font-medium text-warm-ivory">
                      Final payment
                    </span>
                    <span className="font-mono text-lg font-semibold tabular-nums text-brushed-gold">
                      {formatLkr(finalPayment)}
                    </span>
                  </div>

                  {/* Clean Hairline Promo Code Input */}
                  <form
                    onSubmit={handleApplyPromo}
                    className="mt-2 flex items-center gap-3 border-b border-champagne-gold/25 pb-2"
                  >
                    <label htmlFor="checkout-promo-input" className="sr-only">
                      Promo code
                    </label>
                    <input
                      id="checkout-promo-input"
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Enter promo code"
                      className="h-9 flex-1 bg-transparent font-body text-xs text-warm-ivory placeholder:text-[#BFAF92]/45 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-9 shrink-0 cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-brushed-gold transition-colors hover:text-gold-bright"
                    >
                      APPLY
                    </button>
                  </form>

                  {promoFeedback && (
                    <p className="font-mono text-[10px] tracking-[0.12em] text-brushed-gold/90">
                      {promoFeedback}
                    </p>
                  )}
                </div>

                {/* Primary Checkout Button */}
                {step === 'cart' ? (
                  <div className="flex flex-col gap-3">
                    <button
                      type="button"
                      disabled={selectedItems.length === 0}
                      onClick={handleEnterDetails}
                      className="w-full cursor-pointer bg-gradient-to-r from-[#F6ECD7] via-[#DFB96E] to-[#B68C41] py-4 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#090909] shadow-[0_10px_28px_rgba(212,174,98,0.18)] transition-all duration-300 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      CHECKOUT
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <button
                      type="submit"
                      form="checkout-details-form"
                      className="w-full cursor-pointer bg-gradient-to-r from-[#F6ECD7] via-[#DFB96E] to-[#B68C41] py-4 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#090909] shadow-[0_10px_28px_rgba(212,174,98,0.18)] transition-all duration-300 hover:brightness-105"
                    >
                      COMPLETE PAYMENT — {formatLkr(finalPayment)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep('cart')}
                      className="w-full cursor-pointer border border-champagne-gold/22 bg-transparent py-3.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#BFAF92] transition-colors hover:border-brushed-gold hover:text-warm-ivory"
                    >
                      RETURN TO CART SELECTION
                    </button>
                  </div>
                )}

                {/* Accepted Payment Provider Marks */}
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 pt-2 opacity-85">
                  <svg
                    viewBox="0 0 64 24"
                    className="h-4 w-auto"
                    role="img"
                    aria-label="Visa"
                  >
                    <text
                      x="2"
                      y="19"
                      fill="#FFFFFF"
                      fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                      fontWeight="800"
                      fontStyle="italic"
                      fontSize="20"
                    >
                      VISA
                    </text>
                    <polygon points="0,4 11,4 9,7 2,7" fill="#F7B600" />
                  </svg>
                  <svg
                    viewBox="0 0 48 30"
                    className="h-5 w-auto"
                    role="img"
                    aria-label="Mastercard"
                  >
                    <circle cx="17" cy="15" r="11.5" fill="#EB001B" />
                    <circle cx="31" cy="15" r="11.5" fill="#F79E1B" />
                    <path
                      d="M24 5.95A11.46 11.46 0 0 0 19.63 15 11.46 11.46 0 0 0 24 24.05 11.46 11.46 0 0 0 28.37 15 11.46 11.46 0 0 0 24 5.95Z"
                      fill="#FF5F00"
                    />
                  </svg>
                  <svg
                    viewBox="0 0 54 22"
                    className="h-4 w-auto"
                    role="img"
                    aria-label="American Express"
                  >
                    <text
                      x="0"
                      y="17"
                      fill="#2E77BC"
                      fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                      fontWeight="800"
                      fontSize="15.5"
                    >
                      AMEX
                    </text>
                  </svg>
                  <svg
                    viewBox="0 0 62 24"
                    className="h-4 w-auto"
                    role="img"
                    aria-label="Stripe"
                  >
                    <text
                      x="0"
                      y="18.5"
                      fill="#635BFF"
                      fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                      fontWeight="800"
                      fontSize="18"
                    >
                      stripe
                    </text>
                  </svg>
                  <svg
                    viewBox="0 0 74 24"
                    className="h-4 w-auto"
                    role="img"
                    aria-label="Adyen"
                  >
                    <text
                      x="0"
                      y="18.5"
                      fill="#0ABF53"
                      fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                      fontWeight="800"
                      fontSize="18"
                    >
                      adyen
                    </text>
                  </svg>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Mobile-Only Sticky Bottom Checkout Summary Bar (zero impact on laptop/PC lg+) */}
      {step === 'cart' && items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-champagne-gold/22 bg-[#0A0908]/96 px-4 pt-3 backdrop-blur-md safe-bottom lg:hidden">
          <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#BFAF92]/70">
                Final Payment · {String(selectedUnitCount).padStart(2, '0')}{' '}
                Items
              </span>
              <span className="font-mono text-base font-semibold tabular-nums text-brushed-gold">
                {formatLkr(finalPayment)}
              </span>
            </div>

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handleEnterDetails}
              className="min-h-[46px] shrink-0 cursor-pointer bg-gradient-to-r from-[#F6ECD7] via-[#DFB96E] to-[#B68C41] px-6 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#090909] shadow-[0_8px_24px_rgba(212,174,98,0.22)] transition-all disabled:cursor-not-allowed disabled:opacity-35"
            >
              CHECKOUT
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
