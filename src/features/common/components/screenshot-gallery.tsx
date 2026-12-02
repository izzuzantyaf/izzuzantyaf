import { Images } from 'lucide-react'
import { useState } from 'react'
import { imageVariant } from '../toolkits'
import { ScreenshotFocus } from './screenshot-focus'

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

export function ScreenshotGallery({
  galleries,
  showDescription = true,
}: ScreenshotGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const openGallery = openIndex === null ? null : galleries[openIndex]
  const screenshots = openGallery?.screenshots ?? []
  const nextScreenshot = screenshots[VISIBLE_SCREENSHOTS]

  function selectGallery(index: number) {
    setActiveIndex(null)
    setOpenIndex(index)
  }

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

      {activeIndex === null ? null : (
        <ScreenshotFocus
          screenshots={screenshots}
          index={activeIndex}
          onIndexChange={setActiveIndex}
          onClose={() => setActiveIndex(null)}
        />
      )}
    </div>
  )
}
