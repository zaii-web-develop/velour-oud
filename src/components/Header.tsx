import type { FilmChapter } from '../data/catalog'
import { MagneticButton } from './MagneticButton'

interface HeaderProps {
  activeChapter: FilmChapter
  menuOpen: boolean
  onOpenMenu: () => void
  bagCount: number
  onOpenBag: () => void
  onNavigateChapter: (chapter: FilmChapter) => void
}

export function Header({
  activeChapter,
  menuOpen,
  onOpenMenu,
  bagCount,
  onOpenBag,
  onNavigateChapter,
}: HeaderProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 mix-blend-difference">
      <div className="mx-auto flex h-24 max-w-[1480px] items-center justify-between gap-4 px-6 md:px-14">
        {/* Top-Left HUD: BRAND · 01 — Chapter Name */}
        <div className="pointer-events-auto flex items-baseline gap-4 md:gap-5">
          <a
            href="#chapter-01"
            onClick={(e) => {
              e.preventDefault()
              onNavigateChapter({
                id: 'chapter-01',
                number: '01',
                title: 'The Arrival',
                slugline: 'EXT. DUBAI DESERT — DUSK',
                heroProgress: 0,
              })
            }}
            className="whitespace-nowrap font-headline text-lg font-light uppercase tracking-[0.26em] text-warm-ivory transition-opacity duration-300 hover:opacity-65 md:text-xl"
          >
            VELOUR OUD
          </a>
          <span
            aria-hidden="true"
            className="hidden h-3 w-px bg-warm-ivory/30 sm:inline-block"
          />
          <span
            id="hud-active-chapter"
            className="hidden font-mono text-[10px] uppercase tracking-[0.26em] tabular-nums text-warm-ivory/75 sm:inline"
          >
            {activeChapter.number} — {activeChapter.title}
          </span>
        </div>

        {/* Top-Right HUD: CHAPTERS + BAG (Sound removed) */}
        <div className="pointer-events-auto flex items-center gap-7 md:gap-10">
          <button
            id="menu-toggle-btn"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="editorial-menu"
            onClick={onOpenMenu}
            className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/85 transition-opacity duration-300 hover:opacity-60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-warm-ivory"
          >
            CHAPTERS
          </button>

          <MagneticButton
            id="open-bag-btn"
            type="button"
            strength={0.14}
            onClick={onOpenBag}
            className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.28em] tabular-nums text-warm-ivory transition-opacity duration-300 hover:opacity-60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-warm-ivory"
          >
            BAG ({bagCount})
          </MagneticButton>
        </div>
      </div>
    </header>
  )
}
