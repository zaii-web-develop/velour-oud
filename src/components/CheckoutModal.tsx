import { useEffect, useRef, useState, type FormEvent } from 'react'
import gsap from 'gsap'
import { CATALOG, type BagItem } from '../data/catalog'

interface CheckoutModalProps {
  open: boolean
  items: BagItem[]
  onClose: () => void
  onCompleteOrder: () => void
}

export function CheckoutModal({
  open,
  items,
  onClose,
  onCompleteOrder,
}: CheckoutModalProps) {
  const modalRef = useRef<HTMLDivElement | null>(null)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [referenceCode, setReferenceCode] = useState('')

  useEffect(() => {
    if (open) {
      setSubmitted(false)
      setReferenceCode(`VO-${Math.floor(100000 + Math.random() * 900000)}`)
    }
  }, [open])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  useEffect(() => {
    if (!open || !modalRef.current) return
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.checkout-dialog',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'power4.out' }
      )
    }, modalRef)

    return () => ctx.revert()
  }, [open])

  if (!open) return null

  const subtotal = items.reduce(
    (sum, item) => sum + CATALOG[item.scentId].prices[item.size] * item.qty,
    0
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    onCompleteOrder()
  }

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={(e) => {
        if (e.target === modalRef.current) onClose()
      }}
      className="fixed inset-0 z-[65] flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-[2px] md:p-8"
    >
      <div className="checkout-dialog hairline-all relative max-h-[90svh] w-full max-w-lg overflow-y-auto rounded-none bg-obsidian p-8 text-warm-ivory md:p-12">
        <div className="hairline-b flex items-start justify-between pb-6">
          <div className="flex flex-col gap-1">
            <span className="micro-label !text-brushed-gold/85">
              DUBAI ATELIER CONCIERGE
            </span>
            <h2
              id="checkout-modal-title"
              className="font-display text-3xl font-light tracking-tight text-warm-ivory md:text-4xl"
            >
              {submitted ? 'Confirmed.' : 'Private Checkout'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close checkout"
            onClick={onClose}
            className="studio-link cursor-pointer font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/60 hover:text-warm-ivory"
          >
            CLOSE
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col gap-8 pt-8">
            <div className="hairline-b flex flex-col gap-3 pb-6">
              <span className="micro-label !text-brushed-gold">
                REFERENCE · {referenceCode}
              </span>
              <p className="font-body text-sm font-light leading-relaxed text-warm-ivory/75">
                {fullName ? `${fullName}, your` : 'Your'} commission is queued
                for 24k gold-leaf engraving and complimentary courier dispatch
                {city ? ` to ${city}` : ''}.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full cursor-pointer rounded-none border border-warm-ivory bg-warm-ivory py-4 font-mono text-[11px] uppercase tracking-[0.28em] text-obsidian transition-colors hover:border-brushed-gold hover:bg-brushed-gold"
            >
              RETURN TO ATELIER
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-8 pt-8">
            {/* Receipt Summary */}
            <div className="hairline-b flex flex-col gap-3 pb-6">
              {items.map((item) => {
                const scent = CATALOG[item.scentId]
                return (
                  <div
                    key={item.uid}
                    className="flex items-baseline justify-between gap-4"
                  >
                    <div>
                      <span className="font-display text-xl font-light text-warm-ivory">
                        {scent.name}
                      </span>
                      <span className="ml-3 micro-label">
                        {item.size}ML × {item.qty}
                      </span>
                      {item.engraving && (
                        <span className="block font-mono text-[10px] uppercase tracking-[0.24em] text-brushed-gold">
                          MONOGRAM: {item.engraving.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs tabular-nums tracking-[0.2em] text-warm-ivory">
                      ${scent.prices[item.size] * item.qty}
                    </span>
                  </div>
                )
              })}
              <div className="hairline-t mt-3 flex items-baseline justify-between pt-4">
                <span className="micro-label !text-warm-ivory/80">TOTAL</span>
                <span className="font-display text-2xl font-light tabular-nums text-brushed-gold">
                  ${subtotal}
                </span>
              </div>
            </div>

            {/* Client Inputs (Bottom Hairline Only) */}
            <div className="flex flex-col gap-6">
              <label className="flex flex-col gap-2">
                <span className="micro-label">FULL NAME</span>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="AMIRA AL-MANSOOR"
                  className="rounded-none border-b border-warm-ivory/20 bg-transparent px-0 py-2.5 font-mono text-xs uppercase tracking-[0.22em] text-warm-ivory placeholder:text-warm-ivory/25 focus:border-brushed-gold focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <label className="flex flex-col gap-2">
                  <span className="micro-label">EMAIL</span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="CLIENT@DOMAIN.COM"
                    className="rounded-none border-b border-warm-ivory/20 bg-transparent px-0 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-warm-ivory placeholder:text-warm-ivory/25 focus:border-brushed-gold focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="micro-label">DESTINATION CITY</span>
                  <input
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="DUBAI · PARIS"
                    className="rounded-none border-b border-warm-ivory/20 bg-transparent px-0 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-warm-ivory placeholder:text-warm-ivory/25 focus:border-brushed-gold focus:outline-none"
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-none border border-brushed-gold bg-brushed-gold py-4 font-mono text-[11px] uppercase tracking-[0.28em] text-obsidian transition-colors hover:bg-transparent hover:text-brushed-gold"
            >
              CONFIRM RESERVATION — ${subtotal}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
