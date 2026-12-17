import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { FILM_CHAPTERS, type FilmChapter } from '../data/catalog'

interface EditorialMenuProps {
  open: boolean
  activeChapterId: string
  onClose: () => void
  onSelectChapter: (chapter: FilmChapter) => void
}

export function EditorialMenu({
  open,
  activeChapterId,
  onClose,
  onSelectChapter,
}: EditorialMenuProps) {
  const backdropRef = useRef<HTMLDivElement | null>(null)
  const panelRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  useEffect(() => {
    if (!open || !backdropRef.current || !panelRef.current) return
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set([backdropRef.current, panelRef.current], {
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
        panelRef.current,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.65, ease: 'power4.out' }
      )
      gsap.fromTo(
        '.scene-jump-item',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.05,
          delay: 0.14,
          ease: 'power4.out',
        }
      )
    }, backdropRef)

    return () => ctx.revert()
  }, [open])

  if (!open) return null

  return (
    <div
      ref={backdropRef}
      id="editorial-menu"
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose()
      }}
      className="fixed inset-0 z-50 flex justify-end bg-obsidian/75 backdrop-blur-[2px]"
    >
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Film Chapters"
        className="hairline-l flex h-[100svh] w-full max-w-[520px] flex-col justify-between bg-obsidian/95 px-5 py-6 safe-bottom backdrop-blur-md sm:px-8 sm:py-8 md:px-10 md:py-10"
      >
        <div className="hairline-b flex items-center justify-between pb-5 sm:pb-6">
          <div className="flex flex-col gap-1">
            <span className="micro-label !text-brushed-gold/85">
              SCENE INDEX · 01 — 05
            </span>
            <span className="font-display text-2xl font-light text-warm-ivory">
              Velour Oud — The Film
            </span>
          </div>
          <button
            id="menu-close-btn"
            type="button"
            aria-label="Close chapters"
            onClick={onClose}
            className="studio-link min-h-[44px] cursor-pointer items-center font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/70 hover:text-warm-ivory sm:min-h-0"
          >
            CLOSE
          </button>
        </div>

        <nav
          aria-label="Film Chapters"
          className="flex flex-1 flex-col justify-center overflow-y-auto py-4"
        >
          {FILM_CHAPTERS.map((chapter) => {
            const isActive = chapter.id === activeChapterId
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => {
                  onClose()
                  onSelectChapter(chapter)
                }}
                className="scene-jump-item hairline-b group flex min-h-[60px] w-full cursor-pointer items-baseline justify-between gap-4 py-4 text-left transition-colors"
              >
                <div className="flex items-baseline gap-4 sm:gap-5">
                  <span
                    className={`font-mono text-[10px] tracking-[0.28em] tabular-nums transition-colors ${
                      isActive ? 'text-brushed-gold' : 'text-warm-ivory/40'
                    }`}
                  >
                    {chapter.number}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span
                      className={`font-display text-2xl font-light tracking-tight transition-colors duration-300 md:text-3xl ${
                        isActive
                          ? 'text-warm-ivory'
                          : 'text-warm-ivory/65 group-hover:text-warm-ivory'
                      }`}
                    >
                      {chapter.title}
                    </span>
                    <span className="micro-label !text-[9px]">
                      {chapter.slugline}
                    </span>
                  </div>
                </div>
                <span
                  className={`shrink-0 font-mono text-[10px] uppercase tracking-[0.24em] transition-opacity ${
                    isActive
                      ? 'text-brushed-gold opacity-100'
                      : 'text-warm-ivory/50 opacity-70 sm:opacity-0 sm:group-hover:opacity-100'
                  }`}
                >
                  {isActive ? 'NOW' : 'JUMP →'}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="hairline-t flex items-center justify-between pt-5">
          <span className="micro-label">COLOMBO · SRI LANKA</span>
          <span className="micro-label">35% EXTRAIT DE PARFUM</span>
        </div>
      </aside>
    </div>
  )
}
