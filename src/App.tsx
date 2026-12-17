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
import { ArchiveShowcaseSection } from './components/ArchiveShowcaseSection'
import { ReserveOrbitalSection } from './components/ReserveOrbitalSection'
import { FinaleSection } from './components/FinaleSection'
import { BagDrawer } from './components/BagDrawer'
import { CheckoutPage } from './components/CheckoutPage'
import { ProductGridSection } from './components/ProductGridSection'

gsap.registerPlugin(ScrollTrigger)

type AppRoute = 'home' | 'checkout'

function readInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return 'home'
  return window.location.pathname === '/checkout' ? 'checkout' : 'home'
}

export function App() {
  const pageRef = useRef<HTMLDivElement | null>(null)
  const pendingChapterRef = useRef<string | null>(null)

  const [route, setRoute] = useState<AppRoute>(readInitialRoute)
  const [showPreloader, setShowPreloader] = useState(
    () => readInitialRoute() === 'home'
  )
  const { scrollToTarget, scrollToY } = useSmoothScroll(route === 'home')

  const [loadProgress, setLoadProgress] = useState(25)
  const [stageReady, setStageReady] = useState(false)
  const [activeChapterId, setActiveChapterId] = useState('chapter-01')

  const [menuOpen, setMenuOpen] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)

  const [bag, setBag] = useState<BagItem[]>([
    {
      uid: 'item-initial',
      scentId: 'noir-oud',
      size: 50,
      engraving: '',
      qty: 1,
    },
  ])

  const totalBagCount = bag.reduce((sum, item) => sum + item.qty, 0)
  const activeChapter: FilmChapter =
    FILM_CHAPTERS.find((c) => c.id === activeChapterId) ?? FILM_CHAPTERS[0]

  // Sync browser Back / Forward buttons with separate /checkout route
  useEffect(() => {
    const onPopState = () => {
      const nextRoute: AppRoute =
        window.location.pathname === '/checkout' ? 'checkout' : 'home'
      setRoute(nextRoute)
      if (nextRoute === 'home') {
        setShowPreloader(false)
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // Master ScrollTrigger chapter sync (home page only)
  useEffect(() => {
    if (route !== 'home') return
    const root = pageRef.current
    if (!root) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const isFinePointer = window.matchMedia('(pointer: fine)').matches

    const ctx = gsap.context(() => {
      // Dynamic HUD chapter tracking for Chapters 02 -> Products -> Finale
      const trackedIds = [
        'chapter-02',
        'chapter-03',
        'chapter-04',
        'chapter-products',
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

    // Jump to requested chapter if returning from the separate checkout page
    if (pendingChapterRef.current) {
      const targetId = pendingChapterRef.current
      pendingChapterRef.current = null
      window.setTimeout(() => {
        const el = document.getElementById(targetId)
        el?.scrollIntoView({ behavior: 'smooth' })
      }, 120)
    }

    return () => ctx.revert()
  }, [route])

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

  const addItemToBag = useCallback(
    (scentId: ScentId, size: FlaconSize, qty: number, openDrawer: boolean) => {
      setBag((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.scentId === scentId && item.size === size && !item.engraving
        )
        if (idx !== -1) {
          return prev.map((item, i) =>
            i === idx ? { ...item, qty: item.qty + qty } : item
          )
        }
        return [
          ...prev,
          {
            uid: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            scentId,
            size,
            engraving: '',
            qty,
          },
        ]
      })
      if (openDrawer) setBagOpen(true)
    },
    []
  )

  const handleAcquireFragrance = useCallback(
    (scentId: ScentId, size: FlaconSize, qty: number) => {
      addItemToBag(scentId, size, qty, true)
    },
    [addItemToBag]
  )

  const handleQuickAddInCheckout = useCallback(
    (scentId: ScentId, size: FlaconSize = 50) => {
      addItemToBag(scentId, size, 1, false)
    },
    [addItemToBag]
  )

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

  const handleRemoveBagItem = useCallback((uid: string) => {
    setBag((prev) => prev.filter((item) => item.uid !== uid))
  }, [])

  const handleClearBagItems = useCallback((uids: string[]) => {
    const removeSet = new Set(uids)
    setBag((prev) => prev.filter((item) => !removeSet.has(item.uid)))
  }, [])

  // Navigate from Cart Drawer's Checkout Button -> Separate /checkout Page
  const handleProceedToCheckout = useCallback(() => {
    setBagOpen(false)
    setMenuOpen(false)
    setShowPreloader(false)
    if (window.location.pathname !== '/checkout') {
      window.history.pushState({ page: 'checkout' }, '', '/checkout')
    }
    setRoute('checkout')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const handleReturnHome = useCallback((chapterId?: string) => {
    pendingChapterRef.current = chapterId ?? null
    setShowPreloader(false)
    if (window.location.pathname !== '/') {
      window.history.pushState({ page: 'home' }, '', '/')
    }
    setRoute('home')
    if (!chapterId) {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [])

  const handleCompleteOrder = useCallback((orderedUids: string[]) => {
    const orderedSet = new Set(orderedUids)
    setBag((prev) => prev.filter((item) => !orderedSet.has(item.uid)))
  }, [])

  const handleStageReady = useCallback(() => {
    setStageReady(true)
  }, [])

  const handleReplayFilm = useCallback(() => {
    scrollToY(0)
    setActiveChapterId('chapter-01')
  }, [scrollToY])

  // SEPARATE STANDALONE CHECKOUT PAGE (/checkout)
  if (route === 'checkout') {
    return (
      <div className="bg-obsidian text-warm-ivory">
        <GrainOverlay />
        <CustomCursor />
        <CheckoutPage
          items={bag}
          onBackHome={handleReturnHome}
          onChangeSize={handleBagSizeChange}
          onChangeQty={handleBagQtyChange}
          onChangeEngraving={handleBagEngravingChange}
          onRemoveItem={handleRemoveBagItem}
          onClearItems={handleClearBagItems}
          onAddQuickItem={handleQuickAddInCheckout}
          onCompleteOrder={handleCompleteOrder}
        />
      </div>
    )
  }

  return (
    <div ref={pageRef} className="page-shell bg-obsidian text-warm-ivory">
      <GrainOverlay />
      <CustomCursor />
      {showPreloader && (
        <Preloader loadProgress={loadProgress} ready={stageReady} />
      )}

      {/* Clean Luxury E-Commerce Header */}
      <Header
        activeChapter={activeChapter}
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
        bagCount={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
        onNavigateChapter={handleNavigateChapter}
        onOpenCheckout={handleProceedToCheckout}
      />

      {/* Slide-Over Scene Jumper */}
      <EditorialMenu
        open={menuOpen}
        activeChapterId={activeChapterId}
        onClose={() => setMenuOpen(false)}
        onSelectChapter={handleNavigateChapter}
      />

      {/* Bottom-Left Subtle Floating WhatsApp Micro-Action */}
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

        {/* Chapter 02: The Collection */}
        <CollectionSection />

        {/* Chapter 03: Private Archive Interactive Flacon Showcase */}
        <ArchiveShowcaseSection onAcquire={handleAcquireFragrance} />

        {/* Chapter 04: Reserve Collection 6-Bottle Orbital Flow Carousel */}
        <ReserveOrbitalSection onAcquire={handleAcquireFragrance} />

        {/* Chapter 05: All Fragrances Product Grid (Directly Before Footer) */}
        <ProductGridSection onAcquire={handleAcquireFragrance} />
      </main>

      {/* Finale Footer */}
      <FinaleSection
        onReplayFilm={handleReplayFilm}
        onNavigateChapter={handleNavigateChapter}
      />

      {/* Boutique-Receipt Slide-Out Cart Drawer -> Links Checkout Button to Separate /checkout Page */}
      <BagDrawer
        open={bagOpen}
        items={bag}
        onClose={() => setBagOpen(false)}
        onChangeSize={handleBagSizeChange}
        onChangeQty={handleBagQtyChange}
        onChangeEngraving={handleBagEngravingChange}
        onProceedToCheckout={handleProceedToCheckout}
      />
    </div>
  )
}

export default App
