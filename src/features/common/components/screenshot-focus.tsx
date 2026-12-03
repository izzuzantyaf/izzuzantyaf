import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { imageVariant } from '../toolkits'
import type { Screenshot } from './screenshot-gallery'

interface ScreenshotFocusProps {
  screenshots: Screenshot[]
  index: number
  onIndexChange: (index: number) => void
  onClose: () => void
  showCaption?: boolean
}

const MAX_ZOOM = 4
const DOUBLE_TAP_ZOOM = 1.8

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

// A pan only counts while the scaled image is larger than the viewport, and
// never far enough to leave a gap at the edge of the screen.
function clampPan(zoom: ZoomState, element: HTMLImageElement) {
  // clientWidth/Height are the layout box, unaffected by the zoom transform.
  const limitX = Math.max(
    0,
    (element.clientWidth * zoom.scale - window.innerWidth) / 2,
  )
  const limitY = Math.max(
    0,
    (element.clientHeight * zoom.scale - window.innerHeight) / 2,
  )

  return {
    scale: zoom.scale,
    x: Math.min(limitX, Math.max(-limitX, zoom.x)),
    y: Math.min(limitY, Math.max(-limitY, zoom.y)),
  }
}

export function ScreenshotFocus({
  screenshots,
  index,
  onIndexChange,
  onClose,
  showCaption = true,
}: ScreenshotFocusProps) {
  const [zoom, setZoom] = useState<ZoomState>(IDENTITY_ZOOM)
  const pointersRef = useRef(new Map<number, { x: number; y: number }>())
  const pinchRef = useRef<PinchState | null>(null)

  const screenshot = screenshots[index]

  function showOffset(offset: number) {
    // A new screenshot starts unzoomed.
    setZoom(IDENTITY_ZOOM)
    onIndexChange(wrapIndex(index, offset, screenshots.length))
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
      setZoom(
        clampPan(
          {
            scale: clampZoom(pinch.zoom.scale * (distance / pinch.distance)),
            x: pinch.zoom.x + (first.x + second.x) / 2 - pinch.midpoint.x,
            y: pinch.zoom.y + (first.y + second.y) / 2 - pinch.midpoint.y,
          },
          event.currentTarget,
        ),
      )
      return
    }

    if (pointers.size === 1 && zoom.scale > 1) {
      setZoom(
        clampPan(
          {
            scale: zoom.scale,
            x: zoom.x + event.clientX - previous.x,
            y: zoom.y + event.clientY - previous.y,
          },
          event.currentTarget,
        ),
      )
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

    setZoom(
      clampPan(
        {
          scale,
          x: dx - ratio * (dx - zoom.x),
          y: dy - ratio * (dy - zoom.y),
        },
        event.currentTarget,
      ),
    )
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') showOffset(-1)
      if (event.key === 'ArrowRight') showOffset(1)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  // The overlay is the only thing on screen, so the page behind must not scroll.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  if (!screenshot) return null

  // Portalled to the body: a transformed ancestor would otherwise become the
  // containing block for the fixed overlay.
  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-6">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close screenshot preview"
        className="absolute inset-0 size-full bg-black/40 backdrop-blur-md cursor-zoom-out"
      />
      <img
        src={screenshot.src}
        srcSet={`${imageVariant(screenshot.src, 640)} 640w, ${imageVariant(screenshot.src, 1280)} 1280w, ${screenshot.src} 1600w`}
        sizes="(min-width: 1024px) 1280px, 100vw"
        alt={screenshot.caption}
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
      {showCaption ? (
        <p className="relative text-sm leading-snug text-white/85 text-center max-w-[60ch]">
          {screenshot.caption}
        </p>
      ) : null}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => showOffset(-1)}
          aria-label="Previous screenshot"
          className="size-12 grid place-items-center rounded-full bg-neutral-100 text-foreground shadow-lg hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          <ChevronLeft size={22} />
        </button>
        <span className="flex h-12 items-center whitespace-nowrap rounded-full bg-neutral-100 px-5 text-sm text-foreground tabular-nums shadow-lg dark:bg-neutral-900">
          {index + 1} of {screenshots.length}
        </span>
        <button
          type="button"
          onClick={() => showOffset(1)}
          aria-label="Next screenshot"
          className="size-12 grid place-items-center rounded-full bg-neutral-100 text-foreground shadow-lg hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          <ChevronRight size={22} />
        </button>
      </div>
    </div>,
    document.body,
  )
}
