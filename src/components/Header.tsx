import { useEffect, useState } from 'react'
import { FILM_CHAPTERS, type FilmChapter } from '../data/catalog'

interface HeaderProps {
  activeChapter: FilmChapter
  menuOpen: boolean
  onOpenMenu: () => void
  bagCount: number
  onOpenBag: () => void
  onNavigateChapter: (chapter: FilmChapter) => void
  onOpenCheckout?: () => void
}

const NAV_LINKS: Array<{ label: string; chapterId: string }> = [
  { label: 'Home', chapterId: 'chapter-01' },
  { label: 'Collection', chapterId: 'chapter-02' },
  { label: 'Archive', chapterId: 'chapter-03' },
  { label: 'Reserve', chapterId: 'chapter-04' },
  { label: 'Products', chapterId: 'chapter-products' },
  { label: 'Contact', chapterId: 'chapter-05' },
]

export function Header({
  activeChapter,
  menuOpen,
  onOpenMenu,
  bagCount,
  onOpenBag,
  onNavigateChapter,
  onOpenCheckout,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleNavClick = (chapterId: string) => {
    const chapter = FILM_CHAPTERS.find((c) => c.id === chapterId)
    if (chapter) {
      onNavigateChapter(chapter)
    }
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-champagne-gold/18 bg-[#090909]/92 shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md'
          : 'border-b border-champagne-gold/10 bg-[#090909]/68 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 md:h-20 md:gap-6 md:px-12">
        {/* Left: Clean Brand Wordmark */}
        <div className="flex items-center gap-2.5 md:gap-3">
          <button
            id="menu-toggle-btn"
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="editorial-menu"
            onClick={onOpenMenu}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center text-warm-ivory/85 transition-colors hover:text-brushed-gold md:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          <a
            href="#chapter-01"
            onClick={(e) => {
              e.preventDefault()
              handleNavClick('chapter-01')
            }}
            className="whitespace-nowrap font-display text-lg font-normal uppercase tracking-[0.16em] text-warm-ivory transition-colors duration-300 hover:text-brushed-gold sm:text-xl sm:tracking-[0.22em] md:text-2xl"
          >
            VELOUR OUD
          </a>
        </div>

        {/* Center: Simple E-Commerce Store Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex lg:gap-10"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeChapter.id === item.chapterId
            return (
              <a
                key={item.chapterId}
                href={`#${item.chapterId}`}
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick(item.chapterId)
                }}
                className={`relative py-1 font-body text-[13px] tracking-[0.06em] transition-colors duration-250 ${
                  isActive
                    ? 'text-brushed-gold'
                    : 'text-[#D8CBB3]/80 hover:text-warm-ivory'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-brushed-gold transition-transform duration-300 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            )
          })}
        </nav>

        {/* Right: Simple E-Commerce Cart & Checkout Controls */}
        <div className="flex items-center gap-3 sm:gap-5">
          {onOpenCheckout && (
            <button
              type="button"
              onClick={onOpenCheckout}
              className="hidden cursor-pointer font-body text-[13px] tracking-[0.05em] text-[#D8CBB3]/80 transition-colors hover:text-brushed-gold sm:inline-flex"
            >
              Checkout
            </button>
          )}

          <button
            id="open-bag-btn"
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping cart with ${bagCount} items`}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 px-1 py-2 font-body text-xs tracking-[0.08em] text-warm-ivory transition-colors duration-250 hover:text-brushed-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-brushed-gold sm:min-h-0 sm:gap-2.5 sm:px-2"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-4 w-4 text-brushed-gold"
              aria-hidden="true"
            >
              <path d="M6 8h12l-1 12H7L6 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center bg-brushed-gold px-1.5 font-mono text-[10px] font-semibold tabular-nums text-[#090909]">
              {bagCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
