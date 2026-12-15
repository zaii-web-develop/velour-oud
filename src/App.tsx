import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  FILM_CHAPTERS,
  WHATSAPP_URL,
  type BagItem,
  type FilmChapter,
  type FlaconSize,
  type ScentId,
} from './data/catalog'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { GrainOverlay } from './components/GrainOverlay'
import { CustomCursor } from './components/CustomCursor'
import { Preloader } from './components/Preloader'
import { Header } from './components/Header'
import { EditorialMenu } from './components/EditorialMenu'
import { ScrollCinemaCanvas } from './components/ScrollCinemaCanvas'
import { CollectionSection } from './components/CollectionSection'
import { ConfiguratorSection } from './components/ConfiguratorSection'
import { ConciergeSection } from './components/ConciergeSection'
import { FinaleSection } from './components/FinaleSection'
import { BagDrawer } from './components/BagDrawer'
import { CheckoutModal } from './components/CheckoutModal'

gsap.registerPlugin(ScrollTrigger)

export function App() {
  const pageRef = useRef<HTMLDivElement | null>(null)
  const { scrollToTarget, scrollToY } = useSmoothScroll()

  const [loadProgress, setLoadProgress] = useState(25)
  const [stageReady, setStageReady] = useState(false)
  const [activeChapterId, setActiveChapterId] = useState('chapter-01')

  const [menuOpen, setMenuOpen] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  const [bag, setBag] = useState<BagItem[]>([
    {
      uid: 'item-initial',
      scentId: 'noir-oud',
      size: 50,
      engraving: '',
      qty: 1,
    },
  ])

  const [cfgScent, setCfgScent] = useState<ScentId>('noir-oud')
  const [cfgSize, setCfgSize] = useState<FlaconSize>(50)
  const [cfgEngraving, setCfgEngraving] = useState('')
  const [cfgGiftNote, setCfgGiftNote] = useState('')

  const totalBagCount = bag.reduce((sum, item) => sum + item.qty, 0)
  const activeChapter: FilmChapter =
    FILM_CHAPTERS.find((c) => c.id === activeChapterId) ?? FILM_CHAPTERS[0]

  // Master ScrollTrigger chapter sync (03–07) + editorial reveals + parallax
  useEffect(() => {
    const root = pageRef.current
    if (!root) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const isFinePointer = window.matchMedia('(pointer: fine)').matches

    const ctx = gsap.context(() => {
      // Dynamic HUD chapter tracking for Chapters 02 -> 05
      const trackedIds = [
        'chapter-02',
        'chapter-03',
        'chapter-04',
        'chapter-05',
      ]
      trackedIds.forEach((id) => {
        const el = document.getElementById(id)
        if (!el) return
        ScrollTrigger.create({
          trigger: el,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => setActiveChapterId(id),
          onEnterBack: () => setActiveChapterId(id),
        })
      })

      if (prefersReduced) return

      // Masked split-line display headlines
      gsap.utils.toArray<HTMLElement>('.reveal-headline').forEach((el) => {
        const inner = el.querySelectorAll('.split-line-inner')
        if (!inner.length) return
        gsap.from(inner, {
          yPercent: 108,
          duration: 1.05,
          stagger: 0.08,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        })
      })

      // Editorial image clip-path wipes + counter-scale
      gsap.utils.toArray<HTMLElement>('.editorial-wipe').forEach((wrap) => {
        const img = wrap.querySelector('.editorial-wipe-img')
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrap,
            start: 'top 85%',
            once: true,
          },
        })
        tl.fromTo(
          wrap,
          { clipPath: 'inset(12% 0% 12% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.15,
            ease: 'power4.out',
          }
        )
        if (img) {
          tl.fromTo(
            img,
            { scale: 1.12 },
            { scale: 1, duration: 1.25, ease: 'power4.out' },
            0
          )
        }
      })

      // Subtle parallax speed differences on asymmetric lookbook frames (desktop only)
      if (isFinePointer && window.innerWidth >= 1024) {
        gsap.utils.toArray<HTMLElement>('.parallax-frame').forEach((frame) => {
          const speed = Number(frame.getAttribute('data-speed') || '1')
          const delta = (1 - speed) * 140
          gsap.fromTo(
            frame,
            { y: -delta },
            {
              y: delta,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            }
          )
        })
      }
    }, pageRef)

    return () => ctx.revert()
  }, [])

  const handleNavigateChapter = useCallback(
    (chapter: FilmChapter) => {
      if (typeof chapter.heroProgress === 'number') {
        const heroEl = document.getElementById('chapter-01')
        if (heroEl) {
          const scrollable = Math.max(
            1,
            heroEl.offsetHeight - window.innerHeight
          )
          scrollToY(scrollable * chapter.heroProgress)
          setActiveChapterId(chapter.id)
          return
        }
      }
      scrollToTarget(`#${chapter.id}`)
    },
    [scrollToTarget, scrollToY]
  )

  const handleHeroEnter = useCallback(() => {
    setActiveChapterId('chapter-01')
  }, [])

  const handleQuickAdd = useCallback((scentId: ScentId, size: FlaconSize = 50) => {
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.scentId === scentId && item.size === size && !item.engraving
      )
      if (idx !== -1) {
        return prev.map((item, i) =>
          i === idx ? { ...item, qty: item.qty + 1 } : item
        )
      }
      return [
        ...prev,
        {
          uid: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          scentId,
          size,
          engraving: '',
          qty: 1,
        },
      ]
    })
    setBagOpen(true)
  }, [])

  const handleConfigureScent = useCallback(
    (scentId: ScentId) => {
      setCfgScent(scentId)
      scrollToTarget('#chapter-03')
    },
    [scrollToTarget]
  )

  const handleAddConfigured = useCallback(() => {
    setBag((prev) => [
      ...prev,
      {
        uid: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        scentId: cfgScent,
        size: cfgSize,
        engraving: cfgEngraving.trim(),
        giftNote: cfgGiftNote.trim(),
        qty: 1,
      },
    ])
    setBagOpen(true)
  }, [cfgScent, cfgSize, cfgEngraving, cfgGiftNote])

  const handleBagSizeChange = useCallback((uid: string, size: FlaconSize) => {
    setBag((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, size } : item))
    )
  }, [])

  const handleBagQtyChange = useCallback((uid: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.uid === uid ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    )
  }, [])

  const handleBagEngravingChange = useCallback(
    (uid: string, engraving: string) => {
      setBag((prev) =>
        prev.map((item) => (item.uid === uid ? { ...item, engraving } : item))
      )
    },
    []
  )

  const handleProceedToCheckout = useCallback(() => {
    setBagOpen(false)
    setCheckoutOpen(true)
  }, [])

  const handleCompleteOrder = useCallback(() => {
    setBag([])
  }, [])

  const handleStageReady = useCallback(() => {
    setStageReady(true)
  }, [])

  const handleReplayFilm = useCallback(() => {
    scrollToY(0)
    setActiveChapterId('chapter-01')
  }, [scrollToY])

  return (
    <div ref={pageRef} className="page-shell bg-obsidian text-warm-ivory">
      <GrainOverlay />
      <CustomCursor />
      <Preloader loadProgress={loadProgress} ready={stageReady} />

      {/* Persistent Minimal Cinema HUD */}
      <Header
        activeChapter={activeChapter}
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
        bagCount={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
        onNavigateChapter={handleNavigateChapter}
      />

      {/* Slide-Over Scene Jumper (01 — 07) */}
      <EditorialMenu
        open={menuOpen}
        activeChapterId={activeChapterId}
        onClose={() => setMenuOpen(false)}
        onSelectChapter={handleNavigateChapter}
      />

      {/* Bottom-Left Subtle Floating WhatsApp Micro-Action (Zero Bulky Bubble) */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="studio-link fixed bottom-6 left-6 z-30 hidden font-mono text-[10px] uppercase tracking-[0.26em] text-warm-ivory/60 mix-blend-difference transition-colors duration-300 hover:text-warm-ivory md:inline-flex md:left-14"
      >
        <span>Chat on WhatsApp ↗</span>
      </a>

      <main>
        {/* Chapter 01: Pinned 60fps Scroll-Cinema Hero */}
        <ScrollCinemaCanvas
          onHeroEnter={handleHeroEnter}
          onLoadProgress={setLoadProgress}
          onStageReady={handleStageReady}
        />

        {/* Chapter 02: The Collection (Right After Hero — 10x Curved-Arc Showcase with 5s Auto-Slide) */}
        <CollectionSection
          onQuickAdd={handleQuickAdd}
          onConfigureScent={handleConfigureScent}
        />

        {/* Chapter 05: The Bespoke (Atelier Configurator + Gift Note) */}
        <ConfiguratorSection
          selectedScent={cfgScent}
          selectedSize={cfgSize}
          engraving={cfgEngraving}
          giftNote={cfgGiftNote}
          onSelectScent={setCfgScent}
          onSelectSize={setCfgSize}
          onChangeEngraving={setCfgEngraving}
          onChangeGiftNote={setCfgGiftNote}
          onAddConfigured={handleAddConfigured}
          onInspectBag={() => setBagOpen(true)}
        />

        {/* Chapter 06: Private Concierge (3-Step Funnel + Live Dossier) */}
        <ConciergeSection />
      </main>

      {/* Chapter 07: Finale (Soundstage End-Credits + Replay Film) */}
      <FinaleSection onReplayFilm={handleReplayFilm} />

      {/* Boutique-Receipt Slide-Out Cart Drawer */}
      <BagDrawer
        open={bagOpen}
        items={bag}
        onClose={() => setBagOpen(false)}
        onChangeSize={handleBagSizeChange}
        onChangeQty={handleBagQtyChange}
        onChangeEngraving={handleBagEngravingChange}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Private Checkout Modal */}
      <CheckoutModal
        open={checkoutOpen}
        items={bag}
        onClose={() => setCheckoutOpen(false)}
        onCompleteOrder={handleCompleteOrder}
      />
    </div>
  )
}

export default App
