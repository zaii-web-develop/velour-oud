import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { HERO_IMAGE } from '../data/catalog'
import { ObsidianStage } from './ObsidianStage'
import { GoldDustOverlay } from './GoldDustOverlay'

gsap.registerPlugin(ScrollTrigger, SplitText)

interface CinemaManifest {
  aspectRatio: number
  desktop: { basePath: string; frameCount: number; fps: number }
  mobile: { basePath: string; frameCount: number; fps: number }
}

interface ScrollCinemaCanvasProps {
  manifestUrl?: string
  onHeroEnter?: () => void
  onLoadProgress?: (percent: number) => void
  onStageReady?: () => void
}

function padFrame(n: number): string {
  return String(n).padStart(4, '0')
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
) {
  const imgW = img.naturalWidth || img.width
  const imgH = img.naturalHeight || img.height
  if (!imgW || !imgH) return

  const canvasRatio = canvasWidth / canvasHeight
  const imgRatio = imgW / imgH

  let drawW = canvasWidth
  let drawH = canvasHeight
  let offsetX = 0
  let offsetY = 0

  if (imgRatio > canvasRatio) {
    drawH = canvasHeight
    drawW = canvasHeight * imgRatio
    offsetX = (canvasWidth - drawW) * 0.5
  } else {
    drawW = canvasWidth
    drawH = canvasWidth / imgRatio
    offsetY = (canvasHeight - drawH) * 0.5
  }

  ctx.clearRect(0, 0, canvasWidth, canvasHeight)
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH)
}

export function ScrollCinemaCanvas({
  manifestUrl = '/frames/manifest.json',
  onHeroEnter,
  onLoadProgress,
  onStageReady,
}: ScrollCinemaCanvasProps) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const pinRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const headlineRef = useRef<HTMLHeadingElement | null>(null)

  const scrollProgressRef = useRef(0)
  const imagesRef = useRef<Array<HTMLImageElement | null>>([])
  const lastDrawnFrameRef = useRef(-1)

  const [manifest, setManifest] = useState<CinemaManifest | null>(null)
  const [stageMode, setStageMode] = useState<'checking' | 'canvas' | 'procedural'>('checking')
  const [scrollProgress, setScrollProgress] = useState(0)
  const [frameIndex, setFrameIndex] = useState(1)
  const [totalFrames, setTotalFrames] = useState(96)

  // Live scroll-synced telemetry (32% -> 35% Extrait concentration)
  const liveExtractPct = Math.min(35, 32 + Math.round(scrollProgress * 3))
  const activeSceneLabel = '01/05'
  const activeSlugline = '01 · THE ARRIVAL — EXT. DUBAI DESERT — DUSK'

  // 1. Auto-detect /frames/manifest.json; fallback cleanly to procedural Three.js
  useEffect(() => {
    let mounted = true
    fetch(manifestUrl, { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error('No frame manifest')
        return res.json() as Promise<CinemaManifest>
      })
      .then((data) => {
        if (!mounted) return
        if (data?.desktop?.frameCount && data.desktop.frameCount > 0) {
          setManifest(data)
          const isMobile = window.innerWidth < 768
          setTotalFrames(
            isMobile ? data.mobile.frameCount : data.desktop.frameCount
          )
          setStageMode('canvas')
        } else {
          setStageMode('procedural')
          onLoadProgress?.(100)
          onStageReady?.()
        }
      })
      .catch(() => {
        if (!mounted) return
        setStageMode('procedural')
        onLoadProgress?.(100)
        onStageReady?.()
      })

    return () => {
      mounted = false
    }
  }, [manifestUrl, onLoadProgress, onStageReady])

  const renderCanvasFrame = useCallback(
    (requestedIndex: number, force = false) => {
      const canvas = canvasRef.current
      const frames = imagesRef.current
      if (!canvas || frames.length === 0) return

      const clamped = Math.max(
        0,
        Math.min(frames.length - 1, Math.round(requestedIndex))
      )
      let targetImg = frames[clamped]

      if (!targetImg) {
        for (let delta = 1; delta < frames.length; delta++) {
          if (clamped - delta >= 0 && frames[clamped - delta]) {
            targetImg = frames[clamped - delta]
            break
          }
          if (clamped + delta < frames.length && frames[clamped + delta]) {
            targetImg = frames[clamped + delta]
            break
          }
        }
      }

      if (!targetImg) return
      if (!force && lastDrawnFrameRef.current === clamped) return

      const ctx = canvas.getContext('2d', { alpha: false })
      if (!ctx) return

      drawCoverImage(ctx, targetImg, canvas.width, canvas.height)
      lastDrawnFrameRef.current = clamped
    },
    []
  )

  // 2. Progressive 25% unlock frame preloader
  useEffect(() => {
    if (!manifest || stageMode !== 'canvas') return
    let cancelled = false

    const isMobile = window.innerWidth < 768
    const seq = isMobile ? manifest.mobile : manifest.desktop
    const total = seq.frameCount
    imagesRef.current = new Array<HTMLImageElement | null>(total).fill(null)

    const unlockThreshold = Math.max(1, Math.ceil(total * 0.25))
    let loaded = 0
    let unlocked = false

    const loadSingle = (idx: number) =>
      new Promise<void>((resolve) => {
        const img = new Image()
        img.decoding = 'async'
        img.src = `${seq.basePath}/frame_${padFrame(idx + 1)}.webp`
        img.onload = () => {
          if (cancelled) return resolve()
          imagesRef.current[idx] = img
          loaded += 1
          const pct = Math.min(100, Math.round((loaded / unlockThreshold) * 100))
          if (!unlocked) onLoadProgress?.(pct)
          if (idx === 0) renderCanvasFrame(0, true)
          if (!unlocked && loaded >= unlockThreshold) {
            unlocked = true
            onLoadProgress?.(100)
            onStageReady?.()
          }
          resolve()
        }
        img.onerror = () => resolve()
      })

    const run = async () => {
      const batchSize = 6
      for (let i = 0; i < unlockThreshold; i += batchSize) {
        if (cancelled) return
        const slice: Promise<void>[] = []
        for (let j = i; j < Math.min(i + batchSize, unlockThreshold); j++) {
          slice.push(loadSingle(j))
        }
        await Promise.all(slice)
      }
      if (!cancelled && !unlocked) {
        unlocked = true
        onLoadProgress?.(100)
        onStageReady?.()
      }

      for (let i = unlockThreshold; i < total; i += batchSize) {
        if (cancelled) return
        const slice: Promise<void>[] = []
        for (let j = i; j < Math.min(i + batchSize, total); j++) {
          slice.push(loadSingle(j))
        }
        await Promise.all(slice)
      }
    }

    void run()

    return () => {
      cancelled = true
    }
  }, [manifest, stageMode, onLoadProgress, onStageReady, renderCanvasFrame])

  // Resize DPR-capped canvas
  useEffect(() => {
    if (stageMode !== 'canvas') return
    const syncSize = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      renderCanvasFrame(
        scrollProgressRef.current * Math.max(0, imagesRef.current.length - 1),
        true
      )
    }
    syncSize()
    window.addEventListener('resize', syncSize)
    return () => window.removeEventListener('resize', syncSize)
  }, [stageMode, renderCanvasFrame])

  // 3. Pinned ScrollTrigger choreography (`scrub: 0.6`) across Chapters 01 & 02
  useEffect(() => {
    const track = trackRef.current
    const pin = pinRef.current
    if (!track || !pin) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const ctx = gsap.context(() => {
      if (prefersReduced) return

      ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        pin,
        pinSpacing: false,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onEnter: () => onHeroEnter?.(),
        onEnterBack: () => onHeroEnter?.(),
        onUpdate: (self) => {
          const p = self.progress
          scrollProgressRef.current = p
          setScrollProgress(p)

          const maxIdx = Math.max(1, imagesRef.current.length || totalFrames)
          setFrameIndex(Math.min(maxIdx, Math.max(1, Math.round(p * (maxIdx - 1)) + 1)))

          if (stageMode === 'canvas' && imagesRef.current.length > 0) {
            renderCanvasFrame(p * (imagesRef.current.length - 1))
          }
        },
      })
    }, trackRef)

    return () => ctx.revert()
  }, [stageMode, totalFrames, renderCanvasFrame, onHeroEnter])

  // 4. GSAP SplitText masked headline reveal on chapter 01 arrival
  useEffect(() => {
    const headingEl = headlineRef.current
    if (!headingEl) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (prefersReduced) return

    let split: SplitText | null = null
    let cancelled = false

    const animateHeading = () => {
      if (cancelled || !headlineRef.current) return
      split = SplitText.create(headlineRef.current, {
        type: 'lines,words',
        mask: 'lines',
      })
      gsap.from(split.words, {
        yPercent: 105,
        opacity: 0,
        duration: 1.0,
        stagger: 0.06,
        ease: 'power4.out',
      })
    }

    if (document.fonts?.ready) {
      void document.fonts.ready.then(animateHeading)
    } else {
      animateHeading()
    }

    return () => {
      cancelled = true
      split?.revert()
    }
  }, [])

  return (
    <section
      ref={trackRef}
      id="chapter-01"
      data-chapter-id="chapter-01"
      className="relative h-[220vh] w-full bg-obsidian"
    >
      {/* Pinned 100svh Cinema Stage */}
      <div
        ref={pinRef}
        className="relative flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-obsidian px-6 pt-24 pb-10 md:px-14"
      >
        {/* Instant Poster + 60fps Frame-Sequence Canvas OR Procedural Three.js Fallback */}
        <img
          src={HERO_IMAGE}
          alt="Velour Oud Extrait de Parfum film opening frame"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
        />

        {stageMode === 'canvas' && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />
        )}

        {stageMode === 'procedural' && (
          <>
            <div className="pointer-events-none absolute inset-0 z-[5] bg-obsidian/55" />
            <ObsidianStage scrollProgressRef={scrollProgressRef} />
          </>
        )}

        {/* Mouse-Reactive Three.js Floating Gold-Dust Overlay */}
        <GoldDustOverlay />

        {/* Seamless Top & Bottom Vignettes blending into #070709 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-36 bg-gradient-to-b from-obsidian/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-72 bg-gradient-to-b from-transparent via-obsidian/75 to-obsidian"
        />

        {/* Top Screenplay Slugline & Live Telemetry */}
        <div className="relative z-30 mx-auto flex w-full max-w-[1480px] items-center justify-between pt-6">
          <span className="micro-label !text-brushed-gold/85 tabular-nums">
            {activeSlugline}
          </span>
          <div className="hidden items-center gap-6 sm:flex">
            <span className="micro-label tabular-nums">
              EXTRACT · {liveExtractPct}%
            </span>
            <span className="micro-label tabular-nums">
              SCENE · {activeSceneLabel}
            </span>
            <span className="micro-label tabular-nums">
              FRAME · {String(frameIndex).padStart(3, '0')}/
              {String(totalFrames).padStart(3, '0')}
            </span>
          </div>
        </div>

        {/* Bottom Editorial Hero Headline */}
        <div className="relative z-30 mx-auto mt-auto flex w-full max-w-[1480px] flex-col justify-between gap-8 pb-8 md:flex-row md:items-end">
          <div className="flex max-w-3xl flex-col gap-4">
            <h1
              ref={headlineRef}
              className="display-section font-light text-warm-ivory"
            >
              Every scent starts quiet.
            </h1>
            <p className="micro-label max-w-md !tracking-[0.22em] !text-warm-ivory/65">
              EXT. DUBAI DESERT — DUSK · EXTRAIT DE PARFUM
            </p>
          </div>

          {/* Bottom-Right Minimal SCROLL Indicator & Mobile Telemetry */}
          <div className="flex items-center justify-between gap-6 md:flex-col md:items-end md:gap-3">
            <span className="micro-label tabular-nums sm:hidden">
              EXTRACT · {liveExtractPct}% · {activeSceneLabel}
            </span>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-warm-ivory/75">
                SCROLL
              </span>
              <span className="h-px w-10 bg-warm-ivory/30">
                <span
                  className="block h-full origin-left bg-brushed-gold transition-transform duration-150"
                  style={{
                    transform: `scaleX(${Math.max(0.12, scrollProgress)})`,
                  }}
                />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Seamless Vertical Gradient Mask into Obsidian Editorial Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-44 bg-gradient-to-b from-transparent to-obsidian"
      />
    </section>
  )
}
