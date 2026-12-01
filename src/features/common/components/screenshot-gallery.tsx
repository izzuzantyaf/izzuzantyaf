import { ChevronLeft, ChevronRight, Images } from 'lucide-react'
import {
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { imageVariant } from '../toolkits'

export interface Screenshot {
  src: string
  caption: string
}

export interface ScreenshotSet {
  title: string
  // Short label for the switcher; falls back to the first sentence of title.
  navLabel?: string
  description: string
  // Public site to visit, rendered as the section title's "Visit" link.
  href?: string
  screenshots: Screenshot[]
}

interface ScreenshotGalleryProps {
  galleries: ScreenshotSet[]
  showDescription?: boolean
}

// 3x2 grid: the sixth cell is the "show more" tile that opens focus mode.
const GRID_CELLS = 6
const VISIBLE_SCREENSHOTS = GRID_CELLS - 1
const MAX_ZOOM = 4
const DOUBLE_TAP_ZOOM = 2.5

interface ZoomState {
  scale: number
  x: number
  y: number
}

interface PinchState {
  distance: number
  midpoint: { x: number; y: number }
  zoom: ZoomState
}

const IDENTITY_ZOOM: ZoomState = { scale: 1, x: 0, y: 0 }

function wrapIndex(index: number, offset: number, length: number) {
  return (index + offset + length) % length
}

function clampZoom(scale: number) {
  return Math.min(MAX_ZOOM, Math.max(1, scale))
}

export function ScreenshotGallery({
  galleries,
  showDescription = true,
}: ScreenshotGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [zoom, setZoom] = useState<ZoomState>(IDENTITY_ZOOM)
  const pointersRef = useRef(new Map<number, { x: number; y: number }>())
  const pinchRef = useRef<PinchState | null>(null)

  const openGallery = openIndex === null ? null : galleries[openIndex]
  const screenshots = openGallery?.screenshots ?? []
  const activeScreenshot =
    activeIndex === null ? null : screenshots[activeIndex]
  const nextScreenshot = screenshots[VISIBLE_SCREENSHOTS]

  function selectGallery(index: number) {
    setActiveIndex(null)
    setOpenIndex(index)
  }

  function showOffset(offset: number) {
    setActiveIndex((index) =>
      index === null ? index : wrapIndex(index, offset, screenshots.length),
    )
  }

  function startPinch() {
    const [first, second] = [...pointersRef.current.values()]
    if (!first || !second) {
      pinchRef.current = null
      return
    }

    pinchRef.current = {
      distance: Math.hypot(first.x - second.x, first.y - second.y),
      midpoint: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
      zoom,
    }
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLImageElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    })

    if (pointersRef.current.size === 2) startPinch()
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLImageElement>) {
    const pointers = pointersRef.current
    const previous = pointers.get(event.pointerId)
    if (!previous) return

    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })

    const pinch = pinchRef.current
    if (pinch && pointers.size === 2) {
      const [first, second] = [...pointers.values()]
      if (!first || !second) return

      const distance = Math.hypot(first.x - second.x, first.y - second.y)
      setZoom({
        scale: clampZoom(pinch.zoom.scale * (distance / pinch.distance)),
        x: pinch.zoom.x + (first.x + second.x) / 2 - pinch.midpoint.x,
        y: pinch.zoom.y + (first.y + second.y) / 2 - pinch.midpoint.y,
      })
      return
    }

    if (pointers.size === 1 && zoom.scale > 1) {
      setZoom({
        scale: zoom.scale,
        x: zoom.x + event.clientX - previous.x,
        y: zoom.y + event.clientY - previous.y,
      })
    }
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLImageElement>) {
    pointersRef.current.delete(event.pointerId)
    if (pointersRef.current.size < 2) pinchRef.current = null
  }

  function toggleZoom() {
    setZoom((current) =>
      current.scale > 1
        ? IDENTITY_ZOOM
        : { scale: DOUBLE_TAP_ZOOM, x: 0, y: 0 },
    )
  }

  // Trackpads report pinch as ctrl+wheel, so this covers both.
  function handleWheel(event: ReactWheelEvent<HTMLImageElement>) {
    const scale = clampZoom(zoom.scale * Math.exp(-event.deltaY / 300))
    if (scale === 1) {
      setZoom(IDENTITY_ZOOM)
      return
    }

    // Zoom around the cursor: keep the point under it on the same content spot.
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = scale / zoom.scale
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)

    setZoom({
      scale,
      x: dx - ratio * (dx - zoom.x),
      y: dy - ratio * (dy - zoom.y),
    })
  }

  useEffect(() => {
    if (activeIndex === null) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setActiveIndex(null)
      if (event.key === 'ArrowLeft')
        setActiveIndex((index) =>
          index === null ? index : wrapIndex(index, -1, screenshots.length),
        )
      if (event.key === 'ArrowRight')
        setActiveIndex((index) =>
          index === null ? index : wrapIndex(index, 1, screenshots.length),
        )
    }

    setZoom(IDENTITY_ZOOM)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeIndex, screenshots.length])

  return (
    <div className="mt-6 min-w-0">
      {galleries.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {galleries.map((gallery, index) => {
            const isOpen = index === openIndex

            return (
              <button
                key={gallery.navLabel ?? gallery.title}
                type="button"
                onClick={() => selectGallery(index)}
                aria-expanded={isOpen}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors cursor-pointer ${
                  isOpen
                    ? 'border-primary/50 bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
              >
                {gallery.title}
              </button>
            )
          })}
        </div>
      ) : null}

      {openGallery ? (
        <div className="mt-4">
          {showDescription ? (
            <p className="text-sm text-muted-foreground">
              {openGallery.description}
            </p>
          ) : null}

          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 list-none p-0 m-0">
            {openGallery.screenshots
              .slice(0, VISIBLE_SCREENSHOTS)
              .map((screenshot, index) => (
                <li key={screenshot.src} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`View screenshot: ${screenshot.caption}`}
                    className="relative block w-full overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800 hover:border-primary/50 transition-colors cursor-zoom-in"
                  >
                    <img
                      src={imageVariant(screenshot.src, 640)}
                      srcSet={`${imageVariant(screenshot.src, 640)} 640w, ${imageVariant(screenshot.src, 1280)} 1280w`}
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width={1600}
                      height={960}
                      className="block w-full aspect-[16/10] object-cover"
                    />
                  </button>
                </li>
              ))}
            {openGallery.screenshots.length > VISIBLE_SCREENSHOTS ? (
              <li className="min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveIndex(VISIBLE_SCREENSHOTS)}
                  aria-label={`Open focus view of all ${openGallery.screenshots.length} screenshots`}
                  className="relative block w-full aspect-[16/10] overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800 hover:border-primary/50 transition-colors cursor-zoom-in"
                >
                  {nextScreenshot ? (
                    <img
                      src={imageVariant(nextScreenshot.src, 640)}
                      srcSet={`${imageVariant(nextScreenshot.src, 640)} 640w, ${imageVariant(nextScreenshot.src, 1280)} 1280w`}
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width={1600}
                      height={960}
                      className="block size-full scale-110 object-cover blur-md"
                    />
                  ) : null}
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-white/50 text-foreground dark:bg-black/55 dark:text-white">
                    <Images size={18} />
                    <span className="text-sm font-medium">Show more</span>
                    <span className="text-xs tabular-nums">
                      +{openGallery.screenshots.length - VISIBLE_SCREENSHOTS}
                    </span>
                  </span>
                </button>
              </li>
            ) : null}
          </ul>
        </div>
      ) : null}

      {activeScreenshot ? (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-6">
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close screenshot preview"
            className="absolute inset-0 size-full bg-black/40 backdrop-blur-md cursor-zoom-out"
          />
          <img
            src={activeScreenshot.src}
            srcSet={`${imageVariant(activeScreenshot.src, 640)} 640w, ${imageVariant(activeScreenshot.src, 1280)} 1280w, ${activeScreenshot.src} 1600w`}
            sizes="(min-width: 1024px) 1280px, 100vw"
            alt={activeScreenshot.caption}
            // Without this the browser starts a native image drag and pointermove stops.
            draggable={false}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onDoubleClick={toggleZoom}
            onWheel={handleWheel}
            style={{
              transform: `translate3d(${zoom.x}px, ${zoom.y}px, 0) scale(${zoom.scale})`,
            }}
            className={`relative max-h-[70vh] max-w-full w-auto h-auto rounded-lg shadow-2xl touch-none select-none ${
              zoom.scale > 1 ? 'cursor-grab' : 'cursor-zoom-in'
            }`}
          />
          <p className="relative text-sm leading-snug text-white/85 text-center max-w-[60ch]">
            {activeScreenshot.caption}
          </p>
          <div className="relative flex items-center gap-2 text-white">
            <button
              type="button"
              onClick={() => showOffset(-1)}
              aria-label="Previous screenshot"
              className="size-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="text-sm tabular-nums">
              {(activeIndex ?? 0) + 1} / {screenshots.length}
            </span>
            <button
              type="button"
              onClick={() => showOffset(1)}
              aria-label="Next screenshot"
              className="size-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
