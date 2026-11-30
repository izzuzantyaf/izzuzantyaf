import { Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { cn, imageVariant } from '../toolkits'
import type { ScreenshotSet } from './screenshot-gallery'

interface ScreenshotCarouselProps {
  galleries: ScreenshotSet[]
  showDescription?: boolean
}

const AUTOPLAY_MS = 4500
// Native smooth scrolling is browser-timed and quick; a hand-driven tween is
// the only way to make the glide slow enough to read.
const SCROLL_DURATION_MS = 1000
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function easeInOutCubic(progress: number) {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
}

export function ScreenshotCarousel({
  galleries,
  showDescription = true,
}: ScreenshotCarouselProps) {
  const [openIndex, setOpenIndex] = useState(0)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const trackRef = useRef<HTMLUListElement>(null)
  const frameRef = useRef<number | null>(null)

  const openGallery = galleries[openIndex] ?? galleries[0]
  const screenshots = openGallery?.screenshots ?? []
  const count = screenshots.length

  const cancelScroll = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = null
    if (trackRef.current) trackRef.current.style.scrollSnapType = ''
  }, [])

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current
      const slide = track?.children[index] as HTMLElement | undefined
      if (!track || !slide) return

      cancelScroll()

      const trackRect = track.getBoundingClientRect()
      const slideRect = slide.getBoundingClientRect()
      const from = track.scrollLeft
      const to =
        from +
        slideRect.left -
        trackRect.left -
        (trackRect.width - slideRect.width) / 2

      if (Math.abs(to - from) < 1) return

      if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
        track.scrollTo({ left: to, behavior: 'instant' })
        return
      }

      // Mandatory snapping would fight every animation frame, so suspend it
      // for the duration of the tween.
      const element = track
      element.style.scrollSnapType = 'none'
      const start = performance.now()

      function step(now: number) {
        const progress = Math.min(1, (now - start) / SCROLL_DURATION_MS)
        element.scrollLeft = from + (to - from) * easeInOutCubic(progress)

        if (progress < 1) {
          frameRef.current = requestAnimationFrame(step)
          return
        }

        frameRef.current = null
        element.style.scrollSnapType = ''
      }

      frameRef.current = requestAnimationFrame(step)
    },
    [cancelScroll],
  )

  // Pointer drags and dot jumps both land here: snap the active dot to
  // whichever slide sits closest to the track center.
  function handleScroll() {
    const track = trackRef.current
    if (!track) return

    const trackRect = track.getBoundingClientRect()
    const center = trackRect.left + trackRect.width / 2
    let nearest = 0
    let best = Number.POSITIVE_INFINITY

    for (const [index, child] of Array.from(track.children).entries()) {
      const rect = child.getBoundingClientRect()
      const distance = Math.abs(rect.left + rect.width / 2 - center)
      if (distance < best) {
        best = distance
        nearest = index
      }
    }

    setActive(nearest)
  }

  function selectGallery(index: number) {
    setOpenIndex(index)
    setActive(0)
  }

  // Restarting the timer on every index change also gives a drag or dot jump
  // a full interval before autoplay moves again.
  useEffect(() => {
    if (paused || count < 2) return

    const timer = setTimeout(
      () => scrollToSlide((active + 1) % count),
      AUTOPLAY_MS,
    )
    return () => clearTimeout(timer)
  }, [active, paused, count, scrollToSlide])

  useEffect(() => cancelScroll, [cancelScroll])

  if (!openGallery) return null

  return (
    <div className="mt-4 min-w-0">
      {galleries.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {galleries.map((gallery, index) => {
            const isOpen = index === openIndex

            return (
              <button
                key={gallery.title}
                type="button"
                onClick={() => selectGallery(index)}
                aria-expanded={isOpen}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors cursor-pointer',
                  isOpen
                    ? 'border-primary/50 bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                {gallery.title}
              </button>
            )
          })}
        </div>
      ) : null}

      {showDescription ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {openGallery.description}
        </p>
      ) : null}

      {/* A wheel, drag or touch means the user took over the glide. */}
      <ul
        key={openGallery.title}
        ref={trackRef}
        onScroll={handleScroll}
        onWheel={cancelScroll}
        onPointerDown={cancelScroll}
        onTouchStart={cancelScroll}
        aria-label={`${openGallery.title} screenshots`}
        className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[5%] pb-1 list-none m-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {screenshots.map((screenshot, index) => (
          <li
            key={screenshot.src}
            className="shrink-0 basis-full snap-center min-w-0"
          >
            <figure className="m-0">
              <img
                src={imageVariant(screenshot.src, 1280)}
                srcSet={`${imageVariant(screenshot.src, 640)} 640w, ${imageVariant(screenshot.src, 1280)} 1280w`}
                sizes="(min-width: 1024px) 900px, 90vw"
                alt=""
                loading={index === active ? 'eager' : 'lazy'}
                decoding="async"
                width={1488}
                height={840}
                className="block w-full aspect-[16/9] rounded-2xl object-cover"
              />
              <figcaption className="mt-3 mb-1 px-1 text-sm text-muted-foreground">
                {screenshot.caption}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {count > 1 ? (
        <div className="mt-5 flex items-center justify-center gap-3">
          <div className="flex h-14 items-center gap-2 rounded-full bg-background px-6 shadow-sm ring-1 ring-black/5 dark:bg-muted dark:shadow-none dark:ring-white/10">
            {screenshots.map((screenshot, index) => (
              <button
                key={screenshot.src}
                type="button"
                onClick={() => scrollToSlide(index)}
                aria-label={`Go to screenshot ${index + 1} of ${count}`}
                aria-current={index === active}
                className={cn(
                  'rounded-full transition-all duration-300 cursor-pointer',
                  index === active
                    ? 'h-2 w-9 bg-foreground/50'
                    : 'size-2 bg-foreground/20 hover:bg-foreground/40',
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPaused((current) => !current)}
            aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            aria-pressed={paused}
            className="size-14 grid place-items-center rounded-full bg-background shadow-sm ring-1 ring-black/5 hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer dark:bg-muted dark:shadow-none dark:ring-white/10"
          >
            {paused ? (
              <Play
                size={20}
                strokeWidth={0}
                className="fill-current translate-x-px"
              />
            ) : (
              <Pause size={18} strokeWidth={0} className="fill-current" />
            )}
          </button>
        </div>
      ) : null}
    </div>
  )
}
