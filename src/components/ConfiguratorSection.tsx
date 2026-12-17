import type { CSSProperties } from 'react'
import {
  CATALOG,
  CATALOG_LIST,
  type FlaconSize,
  type ScentId,
} from '../data/catalog'
import { MagneticButton } from './MagneticButton'

interface ConfiguratorSectionProps {
  selectedScent: ScentId
  selectedSize: FlaconSize
  engraving: string
  giftNote: string
  onSelectScent: (scentId: ScentId) => void
  onSelectSize: (size: FlaconSize) => void
  onChangeEngraving: (value: string) => void
  onChangeGiftNote: (value: string) => void
  onAddConfigured: () => void
  onInspectBag: () => void
}

export function ConfiguratorSection({
  selectedScent,
  selectedSize,
  engraving,
  giftNote,
  onSelectScent,
  onSelectSize,
  onChangeEngraving,
  onChangeGiftNote,
  onAddConfigured,
  onInspectBag,
}: ConfiguratorSectionProps) {
  const scent = CATALOG[selectedScent]
  const price = scent.prices[selectedSize]

  return (
    <section
      id="chapter-03"
      data-chapter-id="chapter-03"
      className="hairline-t bg-obsidian px-6 py-32 md:px-14 md:py-48"
    >
      <div className="mx-auto grid w-full max-w-[1480px] grid-cols-1 items-start gap-20 lg:grid-cols-12 lg:gap-12">
        {/* Left: Architectural Controls (6 cols) */}
        <div className="flex flex-col gap-12 lg:col-span-6">
          <div className="flex flex-col gap-5">
            <span className="micro-label !text-brushed-gold/80">
              03 · THE BESPOKE — INT. PRIVATE SALON — NIGHT
            </span>
            <h2 className="reveal-headline display-section uppercase text-warm-ivory">
              <span className="split-line-mask">
                <span className="split-line-inner">THE BESPOKE.</span>
              </span>
            </h2>
          </div>

          {/* 01. Composition Hairline Selector */}
          <div className="flex flex-col gap-4">
            <span className="micro-label">01 · COMPOSITION</span>
            <div className="hairline-t flex flex-col">
              {CATALOG_LIST.map((item) => {
                const active = item.id === selectedScent
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectScent(item.id)}
                    className={`hairline-b flex cursor-pointer items-baseline justify-between py-5 text-left transition-colors duration-300 ${
                      active
                        ? 'text-warm-ivory'
                        : 'text-warm-ivory/40 hover:text-warm-ivory/75'
                    }`}
                  >
                    <div className="flex items-baseline gap-5">
                      <span
                        className={`h-px transition-all duration-500 ${
                          active
                            ? 'w-6 bg-brushed-gold'
                            : 'w-2 bg-warm-ivory/20'
                        }`}
                      />
                      <span className="font-display text-2xl font-light tracking-tight md:text-3xl">
                        {item.name}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-brushed-gold/85">
                      {item.concentration}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 02. Volume Selector */}
          <div className="flex flex-col gap-4">
            <span className="micro-label">02 · VOLUME</span>
            <div className="grid max-w-md grid-cols-2 gap-4">
              {(
                [
                  { size: 50, label: '50ML', price: scent.prices[50] },
                  { size: 100, label: '100ML', price: scent.prices[100] },
                ] as { size: FlaconSize; label: string; price: number }[]
              ).map((option) => {
                const active = option.size === selectedSize
                return (
                  <button
                    key={option.size}
                    type="button"
                    onClick={() => onSelectSize(option.size)}
                    className={`flex cursor-pointer items-baseline justify-between rounded-none border px-5 py-4 font-mono text-[11px] uppercase tracking-[0.22em] transition-colors duration-300 ${
                      active
                        ? 'border-brushed-gold text-warm-ivory'
                        : 'border-warm-ivory/15 text-warm-ivory/45 hover:border-warm-ivory/40 hover:text-warm-ivory'
                    }`}
                  >
                    <span>{option.label}</span>
                    <span className="tabular-nums text-brushed-gold">
                      ${option.price}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 03. Complimentary Gold-Leaf Initials + Gift Note */}
          <div className="grid max-w-lg grid-cols-1 gap-8 sm:grid-cols-2">
            <label className="flex w-full flex-col gap-3">
              <span className="micro-label">03 · GOLD INITIALS</span>
              <input
                id="cfg-engraving-input"
                type="text"
                maxLength={12}
                value={engraving}
                onChange={(e) => onChangeEngraving(e.target.value)}
                placeholder="A.M. / 2026"
                className="w-full rounded-none border-b border-warm-ivory/20 bg-transparent px-0 py-3 font-mono text-xs uppercase tracking-[0.28em] text-warm-ivory placeholder:text-warm-ivory/25 transition-colors duration-300 focus:border-brushed-gold focus:outline-none"
              />
            </label>

            <label className="flex w-full flex-col gap-3">
              <span className="micro-label">04 · COMPLIMENTARY GIFT NOTE</span>
              <input
                id="cfg-gift-note-input"
                type="text"
                maxLength={60}
                value={giftNote}
                onChange={(e) => onChangeGiftNote(e.target.value)}
                placeholder="HANDWRITTEN CARD"
                className="w-full rounded-none border-b border-warm-ivory/20 bg-transparent px-0 py-3 font-mono text-xs tracking-[0.14em] text-warm-ivory placeholder:text-warm-ivory/25 transition-colors duration-300 focus:border-brushed-gold focus:outline-none"
              />
            </label>
          </div>

          {/* Crisp Sharp-Edged CTA + Hairline Bag Link */}
          <div className="flex flex-wrap items-center gap-10 pt-2">
            <MagneticButton
              id="cfg-add-btn"
              type="button"
              strength={0.16}
              onClick={onAddConfigured}
              className="inline-flex cursor-pointer items-center justify-center rounded-none border border-brushed-gold bg-brushed-gold px-10 py-4 font-mono text-[11px] uppercase tracking-[0.28em] tabular-nums text-on-brushed-gold transition-colors duration-300 hover:bg-transparent hover:text-brushed-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-brushed-gold"
            >
              ADD TO BAG — ${price}
            </MagneticButton>
            <button
              id="cfg-open-drawer-btn"
              type="button"
              onClick={onInspectBag}
              className="studio-link cursor-pointer font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/65 transition-colors duration-300 hover:text-warm-ivory"
            >
              <span>INSPECT BAG</span>
            </button>
          </div>
        </div>

        {/* Right: Borderless Full-Bleed Preview Plate (5 cols, offset) */}
        <div className="flex flex-col gap-5 lg:col-span-5 lg:col-start-8">
          <div className="flex items-center justify-between">
            <span className="micro-label">ATELIER PROOF</span>
            <span className="micro-label tabular-nums">
              {selectedSize}ML · ${price}
            </span>
          </div>

          <div
            style={{ '--aura-color': scent.auraHex } as CSSProperties}
            className="velocity-media velour-aura relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden bg-obsidian p-10"
          >
            <img
              key={scent.id}
              src={scent.image}
              alt={`Configured ${scent.name} flacon preview`}
              style={
                scent.imageFilter ? { filter: scent.imageFilter } : undefined
              }
              className={`h-[82%] w-auto object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.85)] transition-opacity duration-700 ${
                scent.featherEdges ? 'flacon-edge-clean' : ''
              }`}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-obsidian via-obsidian/65 to-transparent" />
            <div className="absolute inset-x-8 bottom-8 flex flex-col items-center gap-1.5 border-t border-brushed-gold/40 pt-4 text-center">
              <span className="micro-label !text-brushed-gold/80">
                24K GOLD-LEAF LABEL
              </span>
              <span className="font-display text-2xl font-light uppercase tracking-[0.28em] text-warm-ivory">
                {engraving.trim()
                  ? engraving.trim().toUpperCase()
                  : 'VELOUR OUD'}
              </span>
              {giftNote.trim() && (
                <span className="mt-1 font-display text-sm italic text-warm-ivory/70">
                  “{giftNote.trim()}”
                </span>
              )}
            </div>
          </div>

          <div className="hairline-t flex items-center justify-between pt-4">
            <span className="micro-label !text-warm-ivory/75">
              {scent.name} · {selectedSize}ML
            </span>
            <span className="micro-label">COMPLIMENTARY COURIER</span>
          </div>
        </div>
      </div>
    </section>
  )
}
