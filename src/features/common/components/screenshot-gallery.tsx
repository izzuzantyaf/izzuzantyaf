import { ChevronLeft, ChevronRight, Images } from 'lucide-react'
import { useEffect, useState } from 'react'
import { imageVariant } from '../toolkits'

export interface Screenshot {
  src: string
  caption: string
}

export interface ScreenshotSet {
  title: string
  description: string
  screenshots: Screenshot[]
}

interface ScreenshotGalleryProps {
  galleries: ScreenshotSet[]
}

// 3x2 grid: the sixth cell is the "show more" tile that opens focus mode.
const GRID_CELLS = 6
const VISIBLE_SCREENSHOTS = GRID_CELLS - 1

function wrapIndex(index: number, offset: number, length: number) {
  return (index + offset + length) % length
}

export function ScreenshotGallery({ galleries }: ScreenshotGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const openGallery = openIndex === null ? null : galleries[openIndex]
  const screenshots = openGallery?.screenshots ?? []
  const activeScreenshot =
    activeIndex === null ? null : screenshots[activeIndex]
  const nextScreenshot = screenshots[VISIBLE_SCREENSHOTS]

  function toggleGallery(index: number) {
    setActiveIndex(null)
    setOpenIndex((current) => (current === index ? null : index))
  }

  function showOffset(offset: number) {
    setActiveIndex((index) =>
      index === null ? index : wrapIndex(index, offset, screenshots.length),
    )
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
      <div className="flex flex-wrap gap-2">
        {galleries.map((gallery, index) => {
          const isOpen = index === openIndex

          return (
            <button
              key={gallery.title}
              type="button"
              onClick={() => toggleGallery(index)}
              aria-expanded={isOpen}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors cursor-pointer ${
                isOpen
                  ? 'border-primary/50 bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <Images size={14} />
              {gallery.title}
              {/* Inherits the button color: muted-foreground on the open state's accent background is only 4.39:1. */}
              <span className="text-xs tabular-nums">
                {gallery.screenshots.length}
              </span>
            </button>
          )
        })}
      </div>

      {openGallery ? (
        <div className="mt-4">
          <p className="text-sm text-muted-foreground">
            {openGallery.description}
          </p>

          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 list-none p-0 m-0">
            {openGallery.screenshots
              .slice(0, VISIBLE_SCREENSHOTS)
              .map((screenshot, index) => (
                <li key={screenshot.src} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`View screenshot: ${screenshot.caption}`}
                    className="relative block w-full overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800 hover:border-primary/50 transition-colors cursor-zoom-in"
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
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2.5 pt-6 pb-2 text-left text-xs leading-snug text-white line-clamp-2">
                      {screenshot.caption}
                    </span>
                  </button>
                </li>
              ))}
            {openGallery.screenshots.length > VISIBLE_SCREENSHOTS ? (
              <li className="min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveIndex(VISIBLE_SCREENSHOTS)}
                  aria-label={`Open focus view of all ${openGallery.screenshots.length} screenshots`}
                  className="relative block w-full aspect-[16/10] overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800 hover:border-primary/50 transition-colors cursor-zoom-in"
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
            className="relative max-h-[80vh] max-w-full w-auto h-auto rounded-lg shadow-2xl"
          />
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
