import { useState, type FormEvent } from 'react'
import {
  CATALOG,
  CATALOG_LIST,
  WHATSAPP_URL,
  type FlaconSize,
  type ScentId,
} from '../data/catalog'

type BookingType = 'commission' | 'vip-sample'
type DeliveryMode = 'courier' | 'dubai-tasting' | 'colombo-salon'

const STEP_LABELS = [
  { step: 1, label: '01 · YOUR SELECTION' },
  { step: 2, label: '02 · YOUR DETAILS' },
  { step: 3, label: '03 · DELIVERY / CONCIERGE' },
] as const

export function ConciergeSection() {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [bookingType, setBookingType] = useState<BookingType>('commission')
  const [scentId, setScentId] = useState<ScentId>('noir-oud')
  const [size, setSize] = useState<FlaconSize>(100)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')

  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('courier')
  const [city, setCity] = useState('')
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)

  const scent = CATALOG[scentId]
  const estimate =
    bookingType === 'vip-sample' ? 85 : scent.prices[size]

  const deliveryLabel =
    deliveryMode === 'courier'
      ? 'Armored Courier · Worldwide'
      : deliveryMode === 'dubai-tasting'
        ? 'Dubai Penthouse Tasting'
        : 'Colombo Private Salon'

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmittedRef(`VO-VIP-${Math.floor(1000 + Math.random() * 9000)}`)
  }

  return (
    <section
      id="chapter-04"
      data-chapter-id="chapter-04"
      className="hairline-t bg-obsidian px-6 py-32 md:px-14 md:py-48"
    >
      <div className="mx-auto grid w-full max-w-[1480px] grid-cols-1 items-start gap-20 lg:grid-cols-12 lg:gap-12">
        {/* Left: 3-Step Interactive Private Concierge Funnel (7 cols) */}
        <div className="flex flex-col gap-12 lg:col-span-7">
          <div className="flex flex-col gap-5">
            <span className="micro-label !text-brushed-gold/80">
              04 · PRIVATE CONCIERGE — INT. PENTHOUSE LOUNGE — NIGHT
            </span>
            <h2 className="reveal-headline display-section uppercase text-warm-ivory">
              <span className="split-line-mask">
                <span className="split-line-inner">PRIVATE</span>
              </span>
              <span className="split-line-mask">
                <span className="split-line-inner">CONCIERGE.</span>
              </span>
            </h2>
          </div>

          {/* Minimal 1px Hairline Stepper */}
          <div className="hairline-b flex flex-wrap items-center gap-6 pb-5 md:gap-10">
            {STEP_LABELS.map((item) => {
              const isCurrent = step === item.step
              const isPast = step > item.step
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null)
                    setStep(item.step)
                  }}
                  className={`cursor-pointer border-b pb-1 font-mono text-[10px] uppercase tracking-[0.26em] transition-colors ${
                    isCurrent
                      ? 'border-brushed-gold text-warm-ivory'
                      : isPast
                        ? 'border-transparent text-brushed-gold/75 hover:text-warm-ivory'
                        : 'border-transparent text-warm-ivory/35 hover:text-warm-ivory/70'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          {submittedRef ? (
            <div className="hairline-all flex flex-col gap-6 p-8 md:p-10">
              <span className="micro-label !text-brushed-gold">
                DOSSIER RECEIVED · {submittedRef}
              </span>
              <h3 className="font-display text-3xl font-light text-warm-ivory">
                Our concierge will contact you within two hours.
              </h3>
              <p className="font-body text-sm font-light text-warm-ivory/65">
                {fullName ? `${fullName}, your` : 'Your'}{' '}
                {bookingType === 'vip-sample'
                  ? 'VIP Discovery Coffret'
                  : `${scent.name} (${size}ML)`}{' '}
                request via {deliveryLabel} has been logged with our Dubai &amp;
                Colombo desk.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null)
                    setStep(1)
                  }}
                  className="studio-link cursor-pointer font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/70 hover:text-brushed-gold"
                >
                  START NEW DOSSIER
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-10">
              {/* STEP 1: YOUR SELECTION */}
              {step === 1 && (
                <div className="flex flex-col gap-10">
                  <div className="flex flex-col gap-4">
                    <span className="micro-label">REQUEST TYPE</span>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {(
                        [
                          {
                            id: 'commission',
                            title: 'Private Commission',
                            sub: 'Full Engraved Flacon',
                          },
                          {
                            id: 'vip-sample',
                            title: 'VIP Sample Coffret',
                            sub: '3 × 5ML Extraits · $85',
                          },
                        ] as { id: BookingType; title: string; sub: string }[]
                      ).map((opt) => {
                        const active = bookingType === opt.id
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setBookingType(opt.id)}
                            className={`flex cursor-pointer flex-col gap-1.5 rounded-none border p-5 text-left transition-colors ${
                              active
                                ? 'border-brushed-gold text-warm-ivory'
                                : 'border-warm-ivory/15 text-warm-ivory/45 hover:border-warm-ivory/40 hover:text-warm-ivory'
                            }`}
                          >
                            <span className="font-display text-2xl font-light">
                              {opt.title}
                            </span>
                            <span className="micro-label">{opt.sub}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <span className="micro-label">SIGNATURE EXTRAIT</span>
                    <div className="hairline-t flex flex-col">
                      {CATALOG_LIST.map((item) => {
                        const active = item.id === scentId
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setScentId(item.id)}
                            className={`hairline-b flex cursor-pointer items-baseline justify-between py-4 text-left transition-colors ${
                              active
                                ? 'text-warm-ivory'
                                : 'text-warm-ivory/40 hover:text-warm-ivory/75'
                            }`}
                          >
                            <span className="font-display text-2xl font-light">
                              {item.name}
                            </span>
                            <span className="micro-label">
                              {item.concentration}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {bookingType === 'commission' && (
                    <div className="flex flex-col gap-4">
                      <span className="micro-label">FLACON VOLUME</span>
                      <div className="grid max-w-sm grid-cols-2 gap-4">
                        {([50, 100] as FlaconSize[]).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setSize(sz)}
                            className={`cursor-pointer rounded-none border px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em] transition-colors ${
                              size === sz
                                ? 'border-brushed-gold text-warm-ivory'
                                : 'border-warm-ivory/15 text-warm-ivory/45 hover:text-warm-ivory'
                            }`}
                          >
                            {sz}ML · ${scent.prices[sz]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="cursor-pointer rounded-none border border-warm-ivory bg-warm-ivory px-10 py-4 font-mono text-[11px] uppercase tracking-[0.28em] text-obsidian transition-colors hover:border-brushed-gold hover:bg-brushed-gold"
                    >
                      CONTINUE TO DETAILS →
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: YOUR DETAILS */}
              {step === 2 && (
                <div className="flex flex-col gap-8">
                  <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                    <label className="flex flex-col gap-2">
                      <span className="micro-label">FULL NAME</span>
                      <input
                        required
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="ZAYD AL-RASHID"
                        className="rounded-none border-b border-warm-ivory/20 bg-transparent px-0 py-3 font-mono text-xs uppercase tracking-[0.22em] text-warm-ivory placeholder:text-warm-ivory/25 focus:border-brushed-gold focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-2">
                      <span className="micro-label">EMAIL</span>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="PRIVATE@DOMAIN.COM"
                        className="rounded-none border-b border-warm-ivory/20 bg-transparent px-0 py-3 font-mono text-xs uppercase tracking-[0.2em] text-warm-ivory placeholder:text-warm-ivory/25 focus:border-brushed-gold focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                    <label className="flex flex-col gap-2">
                      <span className="micro-label">PHONE / WHATSAPP</span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+971 50 000 0000"
                        className="rounded-none border-b border-warm-ivory/20 bg-transparent px-0 py-3 font-mono text-xs uppercase tracking-[0.2em] text-warm-ivory placeholder:text-warm-ivory/25 focus:border-brushed-gold focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-2">
                      <span className="micro-label">BESPOKE NOTE / INITIALS</span>
                      <input
                        type="text"
                        maxLength={40}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="OPTIONAL"
                        className="rounded-none border-b border-warm-ivory/20 bg-transparent px-0 py-3 font-mono text-xs tracking-[0.16em] text-warm-ivory placeholder:text-warm-ivory/25 focus:border-brushed-gold focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-8 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="studio-link cursor-pointer font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/55 hover:text-warm-ivory"
                    >
                      ← BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="cursor-pointer rounded-none border border-warm-ivory bg-warm-ivory px-10 py-4 font-mono text-[11px] uppercase tracking-[0.28em] text-obsidian transition-colors hover:border-brushed-gold hover:bg-brushed-gold"
                    >
                      CONTINUE TO DELIVERY →
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: DELIVERY / CONCIERGE */}
              {step === 3 && (
                <div className="flex flex-col gap-8">
                  <div className="flex flex-col gap-4">
                    <span className="micro-label">HANDOVER MODE</span>
                    <div className="hairline-t flex flex-col">
                      {(
                        [
                          {
                            id: 'courier',
                            title: 'Armored Courier · Worldwide',
                            sub: 'Complimentary 48h Express',
                          },
                          {
                            id: 'dubai-tasting',
                            title: 'Dubai Penthouse Private Tasting',
                            sub: 'Alserkal Avenue · By Appointment',
                          },
                          {
                            id: 'colombo-salon',
                            title: 'Colombo Salon Appointment',
                            sub: 'Cinnamon Gardens · Private Suite',
                          },
                        ] as { id: DeliveryMode; title: string; sub: string }[]
                      ).map((opt) => {
                        const active = deliveryMode === opt.id
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setDeliveryMode(opt.id)}
                            className={`hairline-b flex cursor-pointer items-baseline justify-between gap-4 py-5 text-left transition-colors ${
                              active
                                ? 'text-warm-ivory'
                                : 'text-warm-ivory/40 hover:text-warm-ivory/75'
                            }`}
                          >
                            <span className="font-display text-2xl font-light">
                              {opt.title}
                            </span>
                            <span className="micro-label hidden sm:inline">
                              {opt.sub}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <label className="flex max-w-md flex-col gap-2">
                    <span className="micro-label">DESTINATION CITY</span>
                    <input
                      required
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="DUBAI · COLOMBO · LONDON"
                      className="rounded-none border-b border-warm-ivory/20 bg-transparent px-0 py-3 font-mono text-xs uppercase tracking-[0.22em] text-warm-ivory placeholder:text-warm-ivory/25 focus:border-brushed-gold focus:outline-none"
                    />
                  </label>

                  <div className="flex flex-wrap items-center gap-8 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="studio-link cursor-pointer font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/55 hover:text-warm-ivory"
                    >
                      ← BACK
                    </button>
                    <button
                      type="submit"
                      className="cursor-pointer rounded-none border border-brushed-gold bg-brushed-gold px-10 py-4 font-mono text-[11px] uppercase tracking-[0.28em] text-obsidian transition-colors hover:bg-transparent hover:text-brushed-gold"
                    >
                      TRANSMIT DOSSIER — ${estimate}
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Right: Sticky Live "Your Dossier — Fills in as you go" Summary Panel (4 cols) */}
        <aside className="hairline-all flex flex-col gap-8 bg-obsidian p-8 lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9 md:p-10">
          <div className="hairline-b flex flex-col gap-1.5 pb-6">
            <span className="micro-label !text-brushed-gold/85">
              YOUR DOSSIER
            </span>
            <span className="font-display text-2xl font-light text-warm-ivory">
              Fills in as you go
            </span>
          </div>

          <dl className="flex flex-col gap-5">
            <div className="hairline-b flex items-baseline justify-between gap-4 pb-4">
              <dt className="micro-label">SERVICE</dt>
              <dd className="font-mono text-[11px] uppercase tracking-[0.18em] text-warm-ivory">
                {bookingType === 'vip-sample' ? 'VIP COFFRET' : 'COMMISSION'}
              </dd>
            </div>

            <div className="hairline-b flex items-baseline justify-between gap-4 pb-4">
              <dt className="micro-label">EXTRAIT</dt>
              <dd className="font-display text-xl font-light text-warm-ivory">
                {scent.name}
                {bookingType === 'commission' ? ` · ${size}ML` : ''}
              </dd>
            </div>

            <div className="hairline-b flex items-baseline justify-between gap-4 pb-4">
              <dt className="micro-label">CLIENT</dt>
              <dd className="font-mono text-[11px] uppercase tracking-[0.16em] text-warm-ivory/80">
                {fullName.trim() || '—'}
              </dd>
            </div>

            <div className="hairline-b flex items-baseline justify-between gap-4 pb-4">
              <dt className="micro-label">CONTACT</dt>
              <dd className="truncate font-mono text-[11px] tracking-[0.12em] text-warm-ivory/80">
                {email.trim() || phone.trim() || '—'}
              </dd>
            </div>

            <div className="hairline-b flex items-baseline justify-between gap-4 pb-4">
              <dt className="micro-label">HANDOVER</dt>
              <dd className="text-right font-mono text-[10px] uppercase tracking-[0.18em] text-warm-ivory/80">
                {deliveryLabel}
                {city.trim() ? ` · ${city.trim().toUpperCase()}` : ''}
              </dd>
            </div>

            {note.trim() && (
              <div className="hairline-b flex items-baseline justify-between gap-4 pb-4">
                <dt className="micro-label">NOTE</dt>
                <dd className="text-right font-display text-sm italic text-warm-ivory/80">
                  “{note.trim()}”
                </dd>
              </div>
            )}

            <div className="flex items-baseline justify-between pt-2">
              <dt className="micro-label !text-warm-ivory/80">ESTIMATE</dt>
              <dd className="font-display text-3xl font-light tabular-nums text-brushed-gold">
                ${estimate}
              </dd>
            </div>
          </dl>

          <div className="hairline-t pt-6">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="studio-link font-mono text-[10px] uppercase tracking-[0.26em] text-warm-ivory/75 transition-colors hover:text-brushed-gold"
            >
              <span>PREFER WHATSAPP? MESSAGE CONCIERGE ↗</span>
            </a>
          </div>
        </aside>
      </div>
    </section>
  )
}
