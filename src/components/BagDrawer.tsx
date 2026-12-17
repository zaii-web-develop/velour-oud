import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import {
  CATALOG,
  formatLkr,
  type BagItem,
  type FlaconSize,
} from '../data/catalog'

interface BagDrawerProps {
  open: boolean
  items: BagItem[]
  onClose: () => void
  onChangeSize: (uid: string, size: FlaconSize) => void
  onChangeQty: (uid: string, delta: number) => void
  onChangeEngraving: (uid: string, engraving: string) => void
  onProceedToCheckout: () => void
}

export function BagDrawer({
  open,
  items,
  onClose,
  onChangeSize,
  onChangeQty,
  onChangeEngraving,
  onProceedToCheckout,
}: BagDrawerProps) {
  const backdropRef = useRef<HTMLDivElement | null>(null)
  const drawerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  useEffect(() => {
    if (!open || !backdropRef.current || !drawerRef.current) return
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set([backdropRef.current, drawerRef.current], {
          opacity: 1,
          x: 0,
        })
        return
      }
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: 'power3.out' }
      )
      gsap.fromTo(
        drawerRef.current,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.65, ease: 'power4.out' }
      )
      gsap.fromTo(
        '.bag-line-item',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.07,
          delay: 0.16,
          ease: 'power4.out',
        }
      )
    }, backdropRef)

    return () => ctx.revert()
  }, [open])

  if (!open) return null

  const totalQty = items.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = items.reduce(
    (sum, item) => sum + CATALOG[item.scentId].prices[item.size] * item.qty,
    0
  )

  return (
    <div
      ref={backdropRef}
      id="bag-backdrop"
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose()
      }}
      className="fixed inset-0 z-50 flex justify-end bg-obsidian/75 backdrop-blur-[2px]"
    >
      <aside
        ref={drawerRef}
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-drawer-title"
        className="hairline-l flex h-[100svh] w-full max-w-[460px] flex-col rounded-none bg-obsidian text-warm-ivory"
      >
        {/* Boutique Receipt Header */}
        <header className="hairline-b flex items-center justify-between px-5 py-5 sm:px-8 sm:py-7">
          <div className="flex flex-col gap-1">
            <span className="micro-label">ATELIER SELECTION</span>
            <h2
              id="bag-drawer-title"
              className="font-display text-3xl font-light tracking-tight text-warm-ivory"
            >
              Your Bag{' '}
              <span className="font-mono text-[11px] tabular-nums tracking-[0.2em] text-warm-ivory/45">
                ({String(totalQty).padStart(2, '0')})
              </span>
            </h2>
          </div>
          <button
            id="close-bag-btn"
            type="button"
            aria-label="Close bag"
            onClick={onClose}
            className="studio-link min-h-[44px] cursor-pointer items-center font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/65 transition-colors hover:text-warm-ivory sm:min-h-0"
          >
            CLOSE
          </button>
        </header>

        {/* Line Items separated by 1px Hairlines */}
        <div
          id="bag-items-container"
          className="flex flex-1 flex-col overflow-y-auto px-5 sm:px-8"
        >
          {items.length === 0 ? (
            <div className="my-auto flex flex-col gap-3 py-16 text-center">
              <p className="font-display text-2xl font-light text-warm-ivory">
                Empty Selection.
              </p>
              <span className="micro-label">
                CHOOSE AN EXTRAIT TO BEGIN
              </span>
            </div>
          ) : (
            items.map((item) => {
              const scent = CATALOG[item.scentId]
              const linePrice = scent.prices[item.size] * item.qty
              return (
                <div
                  key={item.uid}
                  className="bag-line-item hairline-b flex flex-col gap-4 py-5 sm:gap-5 sm:py-7"
                >
                  <div className="flex gap-4 sm:gap-5">
                    <img
                      src={scent.image}
                      alt={scent.name}
                      style={
                        scent.imageFilter
                          ? { filter: scent.imageFilter }
                          : undefined
                      }
                      className={`h-24 w-20 shrink-0 object-contain py-1 ${
                        scent.featherEdges ? 'flacon-edge-clean' : ''
                      }`}
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-2xl font-light text-warm-ivory">
                            {scent.name}
                          </h3>
                          <span className="micro-label">
                            {scent.concentration}
                          </span>
                        </div>
                        <span className="whitespace-nowrap font-mono text-xs tabular-nums tracking-[0.12em] text-warm-ivory">
                          {formatLkr(linePrice)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-3">
                        {/* Sharp 1px Size Toggle */}
                        <div className="inline-flex items-center gap-4">
                          {([50, 100] as FlaconSize[]).map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => onChangeSize(item.uid, sz)}
                              className={`cursor-pointer border-b py-1.5 font-mono text-[10px] uppercase tracking-[0.24em] transition-colors sm:py-0 sm:pb-0.5 ${
                                item.size === sz
                                  ? 'border-brushed-gold text-warm-ivory'
                                  : 'border-transparent text-warm-ivory/40 hover:text-warm-ivory/75'
                              }`}
                            >
                              {sz}ML
                            </button>
                          ))}
                        </div>

                        {/* Minimal Quantity Controls */}
                        <div className="inline-flex items-center gap-1 sm:gap-4">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => onChangeQty(item.uid, -1)}
                            className="flex h-10 w-10 cursor-pointer items-center justify-center font-mono text-sm text-warm-ivory/70 transition-colors hover:text-warm-ivory sm:h-auto sm:w-auto sm:text-xs sm:text-warm-ivory/60"
                          >
                            −
                          </button>
                          <span className="min-w-[18px] text-center font-mono text-[11px] tabular-nums text-warm-ivory">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => onChangeQty(item.uid, 1)}
                            className="flex h-10 w-10 cursor-pointer items-center justify-center font-mono text-sm text-warm-ivory/70 transition-colors hover:text-warm-ivory sm:h-auto sm:w-auto sm:text-xs sm:text-warm-ivory/60"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Minimal Bottom-Hairline Monogram Input */}
                  <label className="flex items-center justify-between gap-4 pt-1">
                    <span className="micro-label shrink-0">MONOGRAM</span>
                    <input
                      type="text"
                      maxLength={12}
                      value={item.engraving}
                      onChange={(e) =>
                        onChangeEngraving(item.uid, e.target.value)
                      }
                      placeholder="OPTIONAL"
                      className="w-36 border-b border-warm-ivory/15 bg-transparent pb-1 text-right font-mono text-xs uppercase tracking-[0.2em] text-warm-ivory placeholder:text-warm-ivory/25 focus:border-brushed-gold focus:outline-none sm:w-40 sm:text-[10px] sm:tracking-[0.26em]"
                    />
                  </label>
                </div>
              )
            })
          )}
        </div>

        {/* Receipt Footer */}
        <footer className="hairline-t flex flex-col gap-5 px-5 py-5 safe-bottom sm:gap-6 sm:px-8 sm:py-7">
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between">
              <span className="micro-label">COURIER · SRI LANKA</span>
              <span className="micro-label !text-warm-ivory/70">
                ISLANDWIDE
              </span>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="micro-label !text-warm-ivory/80">SUBTOTAL</span>
              <span className="font-display text-2xl font-light tabular-nums text-brushed-gold sm:text-3xl">
                {formatLkr(subtotal)}
              </span>
            </div>
          </div>

          <button
            id="proceed-checkout-btn"
            type="button"
            disabled={items.length === 0}
            onClick={onProceedToCheckout}
            className="inline-flex w-full cursor-pointer items-center justify-center rounded-none border border-warm-ivory bg-warm-ivory px-7 py-4 font-mono text-[11px] uppercase tracking-[0.28em] text-obsidian transition-colors duration-300 hover:border-brushed-gold hover:bg-brushed-gold hover:text-obsidian disabled:cursor-not-allowed disabled:opacity-30"
          >
            PROCEED TO CHECKOUT
          </button>
        </footer>
      </aside>
    </div>
  )
}
