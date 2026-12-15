import { WHATSAPP_URL } from '../data/catalog'

interface FinaleSectionProps {
  onReplayFilm: () => void
}

export function FinaleSection({ onReplayFilm }: FinaleSectionProps) {
  return (
    <footer
      id="chapter-05"
      data-chapter-id="chapter-05"
      className="hairline-t bg-obsidian px-6 py-28 md:px-14 md:py-40"
    >
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-20">
        {/* Top Slugline + Replay Trigger */}
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <span className="micro-label !text-brushed-gold/80">
            05 · FINALE — INT. SOUNDSTAGE 01 — END
          </span>
          <button
            id="replay-film-btn"
            type="button"
            onClick={onReplayFilm}
            className="studio-link cursor-pointer font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory transition-colors duration-300 hover:text-brushed-gold"
          >
            <span>REPLAY THE FILM ↑</span>
          </button>
        </div>

        {/* Minimalist Cinema End-Credits Title */}
        <div className="flex flex-col gap-6">
          <h2 className="display-monolith uppercase text-warm-ivory">
            VELOUR OUD
          </h2>
          <p className="micro-label !text-warm-ivory/65">
            VELOUR OUD · DUBAI &amp; COLOMBO
          </p>
        </div>

        {/* Cinema Credits & Social Links */}
        <div className="hairline-t grid grid-cols-1 gap-8 pt-10 md:grid-cols-12">
          <div className="flex flex-col gap-2 md:col-span-6">
            <span className="micro-label">CREDITS</span>
            <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.22em] text-warm-ivory/55">
              DIRECTION · VELOUR ATELIER &nbsp;/&nbsp; EXTRAIT · ASSAM &amp;
              GRASSE &nbsp;/&nbsp; FLACON · VOLCANIC OBSIDIAN &nbsp;/&nbsp;
              © 2026
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-8 md:col-span-6 md:justify-end">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="studio-link font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/65 hover:text-warm-ivory"
            >
              INSTAGRAM
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="studio-link font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/65 hover:text-brushed-gold"
            >
              WHATSAPP
            </a>
            <a
              href="mailto:concierge@velouroud.com"
              className="studio-link font-mono text-[10px] uppercase tracking-[0.28em] text-warm-ivory/65 hover:text-warm-ivory"
            >
              CONCIERGE
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
