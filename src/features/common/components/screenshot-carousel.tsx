import { ArrowUpRight, Pause, Play } from 'lucide-react'
import type { CSSProperties, PointerEvent, TouchEvent, WheelEvent } from 'react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { cn, imageVariant } from '../toolkits'
import { ScreenshotFocus } from './screenshot-focus'
import type { ScreenshotSet } from './screenshot-gallery'

interface ScreenshotCarouselProps {
  galleries: ScreenshotSet[]
  showDescription?: boolean
  // Brand color for the leading product name in the headline.
  accent?: string
}

const AUTOPLAY_MS = 4500
// Native smooth scrolling is browser-timed and quick; a hand-driven tween is
// the only way to make the glide slow enough to read.
const SCROLL_DURATION_MS = 1000
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
// A drag, swipe or trackpad flick only counts once it is clearly horizontal and
// has travelled far enough, so vertical page scrolling never stops the slideshow.
const SWIPE_THRESHOLD_PX = 32

// Slides alternate their composition (1,2,3,2,1,2,3,...) so the row does not
// read as the same card repeated. Caption moves left -> center -> right ->
// center, the image mirrors it on the opposite side.
const VARIANT_PATTERN = [0, 1, 2, 1]
const CAPTION_ALIGNMENT = [
  'text-left',
  'mx-auto text-center',
  'ml-auto text-right',
]
const IMAGE_ANCHOR = ['-right-[8%]', 'left-1/2 -translate-x-1/2', '-left-[8%]']
// Hover nudges the image towards the card center, so the cropped edge is
// revealed. Anchored variants move diagonally, the centered one vertically.
const IMAGE_HOVER = [
  'hover:-translate-x-5 hover:-translate-y-5',
  'hover:-translate-y-6',
  'hover:translate-x-5 hover:-translate-y-5',
]

function easeInOutCubic(progress: number) {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
}

export function ScreenshotCarousel({
  galleries,
  showDescription = true,
  accent,
}: ScreenshotCarouselProps) {
  const [openIndex, setOpenIndex] = useState(0)
  const [active, setActive] = useState(0)
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  // Autoplay only runs while the carousel is actually on screen.
  const [inView, setInView] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const frameRef = useRef<number | null>(null)
  const gestureRef = useRef({ x: 0, y: 0, wheelX: 0, wheelY: 0 })
  const tabRowRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  // The selected pill is one sliding element, so switching tabs glides instead
  // of cross-fading two backgrounds.
  const [indicator, setIndicator] = useState<{
    left: number
    top: number
    width: number
    height: number
  } | null>(null)

  const measureIndicator = useCallback(() => {
    const tab = tabRefs.current[openIndex]
    if (!tab) return
    setIndicator({
      left: tab.offsetLeft,
      top: tab.offsetTop,
      width: tab.offsetWidth,
      height: tab.offsetHeight,
    })
  }, [openIndex])

  useLayoutEffect(() => {
    measureIndicator()
  }, [measureIndicator])

  // Web fonts and viewport changes move the labels after the first paint.
  useEffect(() => {
    const row = tabRowRef.current
    if (!row) return
    const observer = new ResizeObserver(measureIndicator)
    observer.observe(row)
    const tabs = tabRefs.current.filter(Boolean)
    for (const tab of tabs) if (tab) observer.observe(tab)
    return () => observer.disconnect()
  }, [measureIndicator])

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

  // Jumping to a slide is a deliberate choice, so it takes over from autoplay.
  function jumpToSlide(index: number) {
    setPaused(true)
    scrollToSlide(index)
  }

  // Dragging, swiping or wheel-scrolling hands control to the user as well.
  function takeOver() {
    cancelScroll()
    setPaused(true)
  }

  function startGesture(x: number, y: number) {
    gestureRef.current.x = x
    gestureRef.current.y = y
  }

  function trackGesture(x: number, y: number) {
    const dx = x - gestureRef.current.x
    const dy = y - gestureRef.current.y
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX) return
    if (Math.abs(dx) <= Math.abs(dy)) return

    gestureRef.current.x = x
    gestureRef.current.y = y
    takeOver()
  }

  function trackWheel(event: WheelEvent<HTMLUListElement>) {
    const gesture = gestureRef.current

    // Vertical scrolling dominates: drop whatever horizontal distance we had.
    if (Math.abs(event.deltaY) >= Math.abs(event.deltaX)) {
      gesture.wheelX = 0
      gesture.wheelY = 0
      return
    }

    gesture.wheelX += event.deltaX
    gesture.wheelY += event.deltaY
    if (Math.abs(gesture.wheelX) < SWIPE_THRESHOLD_PX) return

    gesture.wheelX = 0
    gesture.wheelY = 0
    takeOver()
  }

  function handlePointerDown(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== 'mouse') return
    startGesture(event.clientX, event.clientY)
  }

  function handlePointerMove(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== 'mouse' || event.buttons === 0) return
    trackGesture(event.clientX, event.clientY)
  }

  function handleTouchStart(event: TouchEvent<HTMLUListElement>) {
    const touch = event.touches[0]
    if (!touch) return
    startGesture(touch.clientX, touch.clientY)
  }

  function handleTouchMove(event: TouchEvent<HTMLUListElement>) {
    const touch = event.touches[0]
    if (!touch) return
    trackGesture(touch.clientX, touch.clientY)
  }

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    // The margin shrinks the viewport, so a carousel that is mostly scrolled
    // away counts as out of view before it fully leaves.
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '-15% 0px -15% 0px', threshold: 0.35 },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  // Restarting the timer on every index change also gives a drag or dot jump
  // a full interval before autoplay moves again.
  useEffect(() => {
    if (paused || !inView || count < 2) return

    const timer = setTimeout(
      () => scrollToSlide((active + 1) % count),
      AUTOPLAY_MS,
    )
    return () => clearTimeout(timer)
  }, [active, paused, inView, count, scrollToSlide])

  // The active dot doubles as a progress track: it fills over the same interval
  // the autoplay timer runs, and restarts whenever that timer restarts.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new slide needs a fresh fill.
  useEffect(() => {
    const bar = progressRef.current
    if (bar) bar.style.transform = 'scaleX(0)'
    if (paused || !inView || count < 2) return

    const startedAt = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const ratio = Math.min((now - startedAt) / AUTOPLAY_MS, 1)
      if (bar) bar.style.transform = `scaleX(${ratio})`
      if (ratio < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [active, paused, inView, count])

  useEffect(() => cancelScroll, [cancelScroll])

  if (!openGallery) return null

  // The headline is the first line of the title: it takes the brand color,
  // everything after the newline stays body color.
  const [headline, ...headlineRest] = openGallery.title.split('\n')

  return (
    <div
      ref={rootRef}
      className="mt-4 min-w-0"
      style={
        accent ? ({ '--brand-accent': accent } as CSSProperties) : undefined
      }
    >
      <div className="flex flex-col gap-4 px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] sm:flex-row sm:items-start sm:justify-between">
        <h3 className="max-w-[70ch] whitespace-pre-line text-3xl font-semibold sm:text-4xl md:text-4xl lg:text-5xl">
          <span className="brand-accent font-extrabold text-4xl sm:text-5xl lg:text-6xl">
            {headline}
          </span>
          {headlineRest.length > 0 ? (
            <span className="text-3xl font-normal sm:text-4xl lg:text-5xl">{`\n${headlineRest.join('\n')}`}</span>
          ) : null}
        </h3>
        {openGallery.href ? (
          <a
            href={openGallery.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-current px-6 py-3 text-base font-medium sm:mt-1 sm:px-7 sm:py-3.5 sm:text-lg"
          >
            View site
            <ArrowUpRight size={18} />
          </a>
        ) : null}
      </div>
      {galleries.length > 1 ? (
        <div className="mt-5 px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          <div
            ref={tabRowRef}
            className="relative inline-flex max-w-full items-center gap-1 overflow-x-auto whitespace-nowrap rounded-full bg-neutral-100 p-1.5 dark:bg-neutral-900"
          >
            {indicator ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full bg-foreground transition-[left,top,width,height] duration-300 ease-out motion-reduce:transition-none"
                style={indicator}
              />
            ) : null}
            {galleries.map((gallery, index) => {
              const isOpen = index === openIndex

              return (
                <button
                  key={gallery.navLabel ?? gallery.title}
                  ref={(node) => {
                    tabRefs.current[index] = node
                  }}
                  type="button"
                  onClick={() => selectGallery(index)}
                  aria-expanded={isOpen}
                  className={cn(
                    'relative shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-300 ease-out cursor-pointer',
                    isOpen ? 'text-background' : 'text-foreground',
                  )}
                >
                  {gallery.navLabel ?? gallery.title.split('\n')[0]}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      {showDescription ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {openGallery.description}
        </p>
      ) : null}

      {/* A wheel, drag or touch means the user took over the glide. */}
      <ul
        key={openGallery.navLabel ?? openGallery.title}
        ref={trackRef}
        onScroll={handleScroll}
        onWheel={trackWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        aria-label={`${openGallery.title.split('\n')[0]} screenshots`}
        className="mt-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] pb-1 list-none m-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {screenshots.map((screenshot, index) => {
          const variant = VARIANT_PATTERN[index % VARIANT_PATTERN.length]

          return (
            <li
              key={screenshot.src}
              className="shrink-0 basis-full max-w-[1232px] snap-center min-w-0"
            >
              <figure className="relative m-0 min-h-[360px] overflow-hidden rounded-2xl bg-neutral-100 p-6 sm:aspect-[16/9] sm:min-h-0 sm:p-8 lg:p-10 dark:bg-neutral-900">
                <figcaption
                  className={cn(
                    'relative z-10 max-w-[26ch] text-2xl leading-snug font-normal text-balance lg:text-3xl',
                    CAPTION_ALIGNMENT[variant],
                  )}
                >
                  {screenshot.caption}
                </figcaption>
                <button
                  type="button"
                  onClick={() => {
                    jumpToSlide(index)
                    setFocusIndex(index)
                  }}
                  aria-label={`View screenshot: ${screenshot.caption}`}
                  className={cn(
                    'absolute -bottom-[8%] w-[88%] cursor-zoom-in sm:w-[82%] sm:-bottom-[14%]',
                    IMAGE_ANCHOR[variant],
                    IMAGE_HOVER[variant],
                    'transition-transform duration-500 ease-out motion-reduce:transition-none',
                  )}
                >
                  <img
                    src={imageVariant(screenshot.src, 1280)}
                    srcSet={`${imageVariant(screenshot.src, 640)} 640w, ${imageVariant(screenshot.src, 1280)} 1280w`}
                    sizes="(min-width: 1280px) 1010px, 82vw"
                    alt=""
                    draggable={false}
                    loading={index === active ? 'eager' : 'lazy'}
                    decoding="async"
                    width={1488}
                    height={840}
                    className="block w-full rounded-xl object-cover"
                  />
                </button>
              </figure>
            </li>
          )
        })}
      </ul>

      {focusIndex === null ? null : (
        <ScreenshotFocus
          screenshots={screenshots}
          index={focusIndex}
          onIndexChange={setFocusIndex}
          onClose={() => setFocusIndex(null)}
          showCaption={false}
        />
      )}

      {count > 1 ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {/* Gap 4 keeps the 8px dots 24px apart centre to centre, the spacing
              that lets a target this small pass the 24px minimum. */}
          <div className="flex h-14 items-center gap-4 rounded-full bg-neutral-100 px-6 dark:bg-neutral-900">
            {screenshots.map((screenshot, index) => (
              <button
                key={screenshot.src}
                type="button"
                onClick={() => jumpToSlide(index)}
                aria-label={`Go to screenshot ${index + 1} of ${count}`}
                aria-current={index === active}
                className={cn(
                  'rounded-full transition-all duration-300 cursor-pointer',
                  index === active
                    ? 'relative h-2 w-9 overflow-hidden bg-foreground/20'
                    : 'size-2 bg-foreground/20 hover:bg-foreground/40',
                )}
              >
                {index === active ? (
                  <span
                    ref={progressRef}
                    className="absolute inset-0 origin-left rounded-full bg-foreground"
                    style={{ transform: 'scaleX(0)' }}
                  />
                ) : null}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPaused((current) => !current)}
            aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            aria-pressed={paused}
            className="size-14 grid place-items-center rounded-full bg-neutral-100 hover:bg-neutral-200 hover:text-accent-foreground transition-colors cursor-pointer dark:bg-neutral-900 dark:hover:bg-neutral-800"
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
