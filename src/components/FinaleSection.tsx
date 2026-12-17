import { useState, useRef, type MouseEvent } from 'react'
import {
  FILM_CHAPTERS,
  WHATSAPP_URL,
  type FilmChapter,
} from '../data/catalog'

interface FinaleSectionProps {
  onReplayFilm: () => void
  onNavigateChapter?: (chapter: FilmChapter) => void
}

interface PolicyDetail {
  title: string
  summary: string
}

const POLICY_DETAILS: Record<string, PolicyDetail> = {
  courier: {
    title: 'Islandwide Express Courier',
    summary:
      'Every Velour Oud flacon ships via temperature-controlled priority courier from our Colombo 07 atelier across Sri Lanka, insured door-to-door with signature handover.',
  },
  returns: {
    title: '30-Day Return Policy',
    summary:
      'Unopened flacons in sealed obsidian presentation coffrets may be returned or exchanged within 30 days of delivery with complimentary courier collection.',
  },
  provenance: {
    title: 'Extrait Provenance',
    summary:
      'Each batch is hand-numbered and macerated for ninety nights in volcanic stone amphorae using certified aged agarwood, crimson saffron, and natural ambergris.',
  },
  privacy: {
    title: 'Privacy Policy',
    summary:
      'Velour Oud collects only the contact details needed to fulfill private orders and concierge inquiries. Client records are never shared or sold to third parties.',
  },
  terms: {
    title: 'Terms of Service',
    summary:
      'All limited-edition extrait allocations are confirmed upon order review with our Colombo concierge team. Prices are listed in LKR including presentation coffret.',
  },
}

export function FinaleSection({
  onReplayFilm,
  onNavigateChapter,
}: FinaleSectionProps) {
  const wordmarkStageRef = useRef<HTMLDivElement>(null)
  const [lightPos, setLightPos] = useState({ x: 50, y: 26, active: false })
  const [activePolicyKey, setActivePolicyKey] = useState<string | null>(null)

  const handleChapterJump = (chapterId: string) => {
    const target = FILM_CHAPTERS.find((c) => c.id === chapterId)
    if (target && onNavigateChapter) {
      onNavigateChapter(target)
      return
    }
    const el = document.getElementById(chapterId)
    el?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleWordmarkMove = (e: MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return
    }
    const rect = wordmarkStageRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setLightPos({
      x: Math.max(4, Math.min(96, x)),
      y: Math.max(4, Math.min(92, y)),
      active: true,
    })
  }

  const handleWordmarkLeave = () => {
    setLightPos({ x: 50, y: 26, active: false })
  }

  const activePolicy = activePolicyKey ? POLICY_DETAILS[activePolicyKey] : null

  return (
    <footer
      id="chapter-05"
      data-chapter-id="chapter-05"
      className="relative overflow-hidden bg-[#060606] text-warm-ivory"
    >
      {/* 1. MONUMENTAL SCULPTED 3D GLOSSY "ZAII WEB" HORIZON STAGE */}
      <div
        ref={wordmarkStageRef}
        onMouseMove={handleWordmarkMove}
        onMouseLeave={handleWordmarkLeave}
        className="relative w-full overflow-hidden bg-[#050505] pt-16 sm:pt-20 md:pt-28"
      >
        {/* Subtle Midnight Gold Studio Rim Glow above the Sculpted Letters */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 48% 58% at ${lightPos.x}% ${lightPos.y}%, rgba(223, 185, 110, ${lightPos.active ? 0.14 : 0.08}) 0%, rgba(142, 106, 52, 0.04) 44%, transparent 74%)`,
            transition: lightPos.active
              ? 'none'
              : 'background 700ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />

        {/* Monumental Edge-to-Edge Sculpted Wordmark Cropped Cleanly at the Horizon Shelf */}
        <div className="relative mx-auto w-full max-w-[1680px] select-none overflow-hidden px-3 sm:px-6 md:px-10">
          <svg
            viewBox="0 0 1440 238"
            role="img"
            aria-label="ZAII WEB"
            className="block h-auto w-full overflow-hidden"
          >
            <defs>
              {/* Glossy Pitch-Obsidian Metallic Letter Body Fill */}
              <linearGradient
                id="zaii-body-fill"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#211E18" />
                <stop offset="22%" stopColor="#0F0E0C" />
                <stop offset="62%" stopColor="#070706" />
                <stop offset="100%" stopColor="#040404" />
              </linearGradient>

              {/* Outer Brushed Chrome & Champagne-Gold Bevel Rim */}
              <linearGradient
                id="zaii-outer-rim"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(246, 236, 215, 0.6)" />
                <stop offset="18%" stopColor="rgba(223, 185, 110, 0.36)" />
                <stop offset="56%" stopColor="rgba(166, 146, 114, 0.16)" />
                <stop offset="100%" stopColor="rgba(9, 9, 9, 0.08)" />
              </linearGradient>

              {/* Inner Sculpted Glass-Metal Channel Highlight */}
              <linearGradient
                id="zaii-inner-bevel"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(246, 236, 215, 0.38)" />
                <stop offset="35%" stopColor="rgba(212, 174, 98, 0.22)" />
                <stop offset="70%" stopColor="rgba(255, 255, 255, 0.1)" />
                <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
              </linearGradient>

              {/* Cursor-Reactive Liquid Gold Specular Reflection */}
              <radialGradient
                id="zaii-cursor-specular"
                cx={`${lightPos.x}%`}
                cy={`${lightPos.y}%`}
                r={lightPos.active ? '34%' : '42%'}
              >
                <stop
                  offset="0%"
                  stopColor={
                    lightPos.active
                      ? 'rgba(246, 236, 215, 0.94)'
                      : 'rgba(246, 236, 215, 0.56)'
                  }
                />
                <stop
                  offset="38%"
                  stopColor={
                    lightPos.active
                      ? 'rgba(223, 185, 110, 0.58)'
                      : 'rgba(223, 185, 110, 0.26)'
                  }
                />
                <stop offset="100%" stopColor="rgba(223, 185, 110, 0)" />
              </radialGradient>

              {/* Realistic 3D Bevel Specular Lighting Filter */}
              <filter
                id="zaii-3d-bevel"
                x="-6%"
                y="-12%"
                width="112%"
                height="130%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur
                  in="SourceAlpha"
                  stdDeviation="3.4"
                  result="blurredAlpha"
                />
                <feSpecularLighting
                  in="blurredAlpha"
                  surfaceScale="6.5"
                  specularConstant="1.15"
                  specularExponent="28"
                  lightingColor="#F6ECD7"
                  result="specOut"
                >
                  <fePointLight
                    x={Math.round((lightPos.x / 100) * 1440)}
                    y={Math.round((lightPos.y / 100) * 238) - 85}
                    z="240"
                  />
                </feSpecularLighting>
                <feComposite
                  in="specOut"
                  in2="SourceAlpha"
                  operator="in"
                  result="specClipped"
                />
                <feComposite
                  in="SourceGraphic"
                  in2="specClipped"
                  operator="arithmetic"
                  k1="0"
                  k2="1"
                  k3="0.64"
                  k4="0"
                />
              </filter>

              {/* Bottom Horizon Soft Fade Mask so Letters Emerge from Dark Shelf */}
              <linearGradient
                id="zaii-horizon-fade"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="72%" stopColor="#FFFFFF" stopOpacity="0.96" />
                <stop offset="92%" stopColor="#FFFFFF" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.24" />
              </linearGradient>
              <mask id="zaii-horizon-mask">
                <rect
                  x="0"
                  y="0"
                  width="1440"
                  height="238"
                  fill="url(#zaii-horizon-fade)"
                />
              </mask>
            </defs>

            <g mask="url(#zaii-horizon-mask)">
              {/* Deep Offset 3D Shadow Extrusion */}
              <text
                x="50%"
                y="248"
                textAnchor="middle"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                fontWeight="800"
                fontSize="266"
                letterSpacing="10"
                fill="#020202"
                stroke="#020202"
                strokeWidth="12"
                transform="translate(0, 7)"
              >
                ZAII WEB
              </text>

              {/* Primary Glossy 3D Beveled Dark-Chrome Letter Body */}
              <text
                x="50%"
                y="248"
                textAnchor="middle"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                fontWeight="800"
                fontSize="266"
                letterSpacing="10"
                fill="url(#zaii-body-fill)"
                stroke="url(#zaii-outer-rim)"
                strokeWidth="4"
                filter="url(#zaii-3d-bevel)"
              >
                ZAII WEB
              </text>

              {/* Recessed Glossy Channel Contour */}
              <text
                x="50%"
                y="248"
                textAnchor="middle"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                fontWeight="800"
                fontSize="266"
                letterSpacing="10"
                fill="none"
                stroke="url(#zaii-inner-bevel)"
                strokeWidth="1.25"
              >
                ZAII WEB
              </text>

              {/* Interactive Specular Sheen Gliding Across the Outer Edges */}
              <text
                x="50%"
                y="248"
                textAnchor="middle"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                fontWeight="800"
                fontSize="266"
                letterSpacing="10"
                fill="none"
                stroke="url(#zaii-cursor-specular)"
                strokeWidth="2.5"
              >
                ZAII WEB
              </text>
            </g>
          </svg>
        </div>

        {/* Crisp Horizon Shelf Divider & Downward Ambient Reflection (Exact Resend Horizon Architecture) */}
        <div className="relative z-10 w-full bg-[#060606]">
          <div
            aria-hidden="true"
            className="h-px w-full"
            style={{
              background:
                'linear-gradient(90deg, rgba(212,174,98,0.03) 0%, rgba(212,174,98,0.22) 22%, rgba(246,236,215,0.42) 50%, rgba(212,174,98,0.22) 78%, rgba(212,174,98,0.03) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none h-16 w-full sm:h-20 md:h-24"
            style={{
              background:
                'radial-gradient(ellipse 52% 100% at 50% 0%, rgba(223, 185, 110, 0.09) 0%, rgba(142, 106, 52, 0.03) 48%, transparent 82%)',
            }}
          />
        </div>
      </div>

      {/* 2. CLEAN MINIMAL MULTI-COLUMN FOOTER DIRECTORY */}
      <div className="relative bg-[#060606] px-5 pt-4 pb-12 safe-bottom md:px-14 md:pt-6 md:pb-14">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-14">
          {/* Top Directory Row: Address + Social Circles (Left) & 4 Clean Link Columns (Right) */}
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Anchor Column */}
            <div className="flex flex-col justify-between gap-7 lg:col-span-4">
              <div className="flex flex-col gap-2.5">
                <span className="font-display text-lg tracking-[0.14em] text-warm-ivory">
                  VELOUR OUD
                </span>
                <address className="not-italic font-body text-[13px] leading-relaxed text-[#BFAF92]/75">
                  No. 42, Flower Road, Colombo 07
                  <br />
                  Colombo, Sri Lanka
                </address>
                <div className="mt-1 flex flex-col gap-1 font-body text-[13px] text-[#BFAF92]/65">
                  <a
                    href="tel:+94112684920"
                    className="w-fit tabular-nums transition-colors hover:text-warm-ivory"
                  >
                    +94 11 268 4920
                  </a>
                  <a
                    href="mailto:concierge@velouroud.lk"
                    className="w-fit transition-colors hover:text-brushed-gold"
                  >
                    concierge@velouroud.lk
                  </a>
                </div>
              </div>

              {/* Circular Dark-Glass Social Icons */}
              <div className="flex items-center gap-3">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Velour Oud on Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-champagne-gold/18 bg-[#0E0D0B] text-[#BFAF92]/80 transition-all duration-300 hover:border-brushed-gold/55 hover:text-warm-ivory md:h-9 md:w-9"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                  </svg>
                </a>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Velour Oud Concierge on WhatsApp"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-champagne-gold/18 bg-[#0E0D0B] text-[#BFAF92]/80 transition-all duration-300 hover:border-brushed-gold/55 hover:text-warm-ivory md:h-9 md:w-9"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M20 11.5a8.5 8.5 0 0 1-12.5 7.5L4 20l1.1-3.3A8.5 8.5 0 1 1 20 11.5Z" />
                    <path d="M9.5 9.2c.2-.4.5-.4.8-.3l1 .5c.2.1.3.4.2.6l-.4.8c.5.9 1.3 1.7 2.2 2.2l.8-.4c.2-.1.5 0 .6.2l.5 1c.1.3.1.6-.3.8-.6.4-1.6.5-2.7 0a7.6 7.6 0 0 1-3.4-3.4c-.5-1.1-.4-2.1 0-2.7Z" />
                  </svg>
                </a>
                <a
                  href="mailto:concierge@velouroud.com"
                  aria-label="Email Velour Oud Concierge"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-champagne-gold/18 bg-[#0E0D0B] text-[#BFAF92]/80 transition-all duration-300 hover:border-brushed-gold/55 hover:text-warm-ivory md:h-9 md:w-9"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Right 4-Column Navigation Directory */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8 lg:gap-10">
              {/* Column 1: Collection */}
              <div className="flex flex-col gap-3 md:gap-4">
                <h3 className="font-body text-[13px] font-medium tracking-[0.02em] text-warm-ivory">
                  Collection
                </h3>
                <nav
                  aria-label="Collection links"
                  className="flex flex-col gap-1.5 font-body text-[13px] text-[#BFAF92]/68 md:gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handleChapterJump('chapter-02')}
                    className="w-fit cursor-pointer py-1 text-left transition-colors hover:text-warm-ivory md:py-0"
                  >
                    The Collection
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChapterJump('chapter-03')}
                    className="w-fit cursor-pointer py-1 text-left transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Private Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChapterJump('chapter-04')}
                    className="w-fit cursor-pointer py-1 text-left transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Reserve Editions
                  </button>
                  <button
                    id="replay-film-btn"
                    type="button"
                    onClick={onReplayFilm}
                    className="w-fit cursor-pointer py-1 text-left transition-colors hover:text-brushed-gold md:py-0"
                  >
                    Replay Film
                  </button>
                </nav>
              </div>

              {/* Column 2: Maison */}
              <div className="flex flex-col gap-3 md:gap-4">
                <h3 className="font-body text-[13px] font-medium tracking-[0.02em] text-warm-ivory">
                  Maison
                </h3>
                <nav
                  aria-label="Maison links"
                  className="flex flex-col gap-1.5 font-body text-[13px] text-[#BFAF92]/68 md:gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handleChapterJump('chapter-01')}
                    className="w-fit cursor-pointer py-1 text-left transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Atelier Story
                  </button>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit py-1 transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Private Tasting
                  </a>
                  <a
                    href="mailto:concierge@velouroud.com"
                    className="w-fit py-1 transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Press &amp; Inquiries
                  </a>
                  <button
                    type="button"
                    onClick={() => setActivePolicyKey('provenance')}
                    className="w-fit cursor-pointer py-1 text-left transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Extrait Provenance
                  </button>
                </nav>
              </div>

              {/* Column 3: Client Care */}
              <div className="flex flex-col gap-3 md:gap-4">
                <h3 className="font-body text-[13px] font-medium tracking-[0.02em] text-warm-ivory">
                  Client Care
                </h3>
                <nav
                  aria-label="Client care links"
                  className="flex flex-col gap-1.5 font-body text-[13px] text-[#BFAF92]/68 md:gap-3"
                >
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit py-1 transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Concierge Support
                  </a>
                  <button
                    type="button"
                    onClick={() => setActivePolicyKey('courier')}
                    className="w-fit cursor-pointer py-1 text-left transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Global Courier
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePolicyKey('returns')}
                    className="w-fit cursor-pointer py-1 text-left transition-colors hover:text-warm-ivory md:py-0"
                  >
                    30-Day Returns
                  </button>
                  <a
                    href="mailto:concierge@velouroud.com"
                    className="w-fit py-1 transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Contact Atelier
                  </a>
                </nav>
              </div>

              {/* Column 4: Legal */}
              <div className="flex flex-col gap-3 md:gap-4">
                <h3 className="font-body text-[13px] font-medium tracking-[0.02em] text-warm-ivory">
                  Legal
                </h3>
                <nav
                  aria-label="Legal links"
                  className="flex flex-col gap-1.5 font-body text-[13px] text-[#BFAF92]/68 md:gap-3"
                >
                  <button
                    type="button"
                    onClick={() => setActivePolicyKey('privacy')}
                    className="w-fit cursor-pointer py-1 text-left transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Privacy Policy
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePolicyKey('terms')}
                    className="w-fit cursor-pointer py-1 text-left transition-colors hover:text-warm-ivory md:py-0"
                  >
                    Terms of Service
                  </button>
                </nav>
              </div>
            </div>
          </div>

          {/* Optional Clean Inline Policy Drawer when a Policy Link is Clicked */}
          {activePolicy && (
            <div
              role="region"
              aria-label={activePolicy.title}
              className="flex flex-col justify-between gap-4 border-t border-b border-champagne-gold/18 py-5 sm:flex-row sm:items-center"
            >
              <div className="max-w-2xl">
                <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-brushed-gold">
                  {activePolicy.title}
                </h4>
                <p className="mt-1.5 font-body text-[13px] leading-relaxed text-[#BFAF92]/80">
                  {activePolicy.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePolicyKey(null)}
                className="w-fit shrink-0 cursor-pointer font-mono text-[10px] uppercase tracking-[0.22em] text-warm-ivory/65 transition-colors hover:text-brushed-gold"
              >
                Close ×
              </button>
            </div>
          )}

          {/* 3. BOTTOM BAR: Copyright + ZAII WEB Credit & Original Payment Method Provider Logos */}
          <div className="flex flex-col items-center justify-between gap-6 border-t border-champagne-gold/12 pt-8 md:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center md:justify-start">
              <p className="font-body text-xs text-[#BFAF92]/55">
                © 2026 Velour Oud. All rights reserved.
              </p>
              <span
                aria-hidden="true"
                className="hidden h-3 w-px bg-champagne-gold/20 sm:inline-block"
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-champagne-gold/70">
                ZAII WEB
              </span>
            </div>

            {/* Original Full-Color Frameless Payment Method Provider Logos */}
            <div
              aria-label="Accepted payment methods"
              className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 md:justify-end"
            >
              {/* Visa */}
              <a
                href="https://www.visa.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visa"
                className="opacity-90 transition-opacity hover:opacity-100"
              >
                <svg
                  viewBox="0 0 64 24"
                  className="h-[18px] w-auto"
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
                    letterSpacing="0.5"
                  >
                    VISA
                  </text>
                  <polygon points="0,4 11,4 9,7 2,7" fill="#F7B600" />
                </svg>
              </a>

              {/* Mastercard */}
              <a
                href="https://www.mastercard.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mastercard"
                className="opacity-95 transition-opacity hover:opacity-100"
              >
                <svg
                  viewBox="0 0 48 30"
                  className="h-[24px] w-auto"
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
              </a>

              {/* American Express */}
              <a
                href="https://www.americanexpress.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="American Express"
                className="opacity-90 transition-opacity hover:opacity-100"
              >
                <svg
                  viewBox="0 0 54 22"
                  className="h-[18px] w-auto"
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
                    letterSpacing="0.4"
                  >
                    AMEX
                  </text>
                </svg>
              </a>

              {/* Apple Pay */}
              <a
                href="https://www.apple.com/apple-pay/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Apple Pay"
                className="opacity-90 transition-opacity hover:opacity-100"
              >
                <svg
                  viewBox="0 0 68 24"
                  className="h-[19px] w-auto"
                  role="img"
                  aria-label="Apple Pay"
                >
                  <path
                    fill="#FFFFFF"
                    d="M12.9 6.6c.7-.8 1.2-2 1-3.1-1 .1-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4Zm1 1.6c-1.6-.1-3 .9-3.8.9-.8 0-2-.9-3.3-.8-1.7 0-3.2 1-4.1 2.5-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3.1 2.4 1.2-.1 1.7-.8 3.2-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-1-2.6-3.9 0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.3-2Z"
                  />
                  <text
                    x="22"
                    y="19"
                    fill="#FFFFFF"
                    fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                    fontWeight="600"
                    fontSize="16"
                    letterSpacing="-0.2"
                  >
                    Pay
                  </text>
                </svg>
              </a>

              {/* PayPal */}
              <a
                href="https://www.paypal.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PayPal"
                className="opacity-90 transition-opacity hover:opacity-100"
              >
                <svg
                  viewBox="0 0 74 24"
                  className="h-[19px] w-auto"
                  role="img"
                  aria-label="PayPal"
                >
                  <text
                    x="0"
                    y="18"
                    fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                    fontWeight="800"
                    fontStyle="italic"
                    fontSize="17"
                    letterSpacing="-0.4"
                  >
                    <tspan fill="#0079C1">Pay</tspan>
                    <tspan fill="#3AA0E8">Pal</tspan>
                  </text>
                </svg>
              </a>

              {/* Stripe */}
              <a
                href="https://stripe.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Stripe"
                className="opacity-90 transition-opacity hover:opacity-100"
              >
                <svg
                  viewBox="0 0 62 24"
                  className="h-[19px] w-auto"
                  role="img"
                  aria-label="Stripe"
                >
                  <text
                    x="0"
                    y="18.5"
                    fill="#635BFF"
                    fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                    fontWeight="800"
                    fontSize="18.5"
                    letterSpacing="-0.6"
                  >
                    stripe
                  </text>
                </svg>
              </a>

              {/* Adyen */}
              <a
                href="https://www.adyen.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Adyen"
                className="opacity-90 transition-opacity hover:opacity-100"
              >
                <svg
                  viewBox="0 0 74 24"
                  className="h-[18px] w-auto"
                  role="img"
                  aria-label="Adyen"
                >
                  <text
                    x="0"
                    y="18.5"
                    fill="#0ABF53"
                    fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                    fontWeight="800"
                    fontSize="18.5"
                    letterSpacing="-0.6"
                  >
                    adyen
                  </text>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
