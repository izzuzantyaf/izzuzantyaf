import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { ArrowUpRight, Monitor, Moon, Sun } from 'lucide-react'
import { type CSSProperties, useEffect, useRef } from 'react'
import { RecentPosts } from '../features/blog/components/recent-posts'
import {
  BLOG_POSTS_URL,
  recentPostsQueryOptions,
} from '../features/blog/services'
import { LiquidGlassFilter } from '../features/common/components/liquid-glass'
import { Reveal } from '../features/common/components/reveal'
import { ScreenshotCarousel } from '../features/common/components/screenshot-carousel'
import type { ScreenshotSet } from '../features/common/components/screenshot-gallery'
import { ShareButton } from '../features/common/components/share-button'
import { useTheme } from '../features/common/theme'
import { imageVariant } from '../features/common/toolkits'

const PROOF_POINTS = [
  { figure: '4', label: 'years shipping software.' },
  { figure: '3', label: 'platforms shipped end to end.' },
  { figure: '2.5s', label: 'LCP on website pages.' },
  { figure: '450', label: 'test cases bootstrapped.' },
]

export const Route = createFileRoute('/')({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(recentPostsQueryOptions()),
  component: HomePage,
})

interface ExperienceRole {
  title: string
  period: string
  stack: string[]
  summary: string
  galleries?: ScreenshotSet[]
}

interface Experience {
  company: string
  logo: string
  accent: string
  type: string
  duration: string
  location: string
  linkedin: string
  roles: ExperienceRole[]
}

const PROFESSIONAL_EXPERIENCES: Experience[] = [
  {
    company: 'GovTech Procurement by Telkom Indonesia',
    logo: '/images/companies/govtech-procurement.webp',
    accent: '#E6034F',
    type: 'Full-time',
    duration: '2 mos',
    location: 'Jakarta, Indonesia',
    linkedin: 'https://www.linkedin.com/company/govtech-procurement/',
    roles: [
      {
        title: 'Software Engineer',
        period: 'Sep 2026 – Present',
        stack: [
          'Next.js',
          'Turborepo',
          'GraphQL',
          'Codegen',
          'Vitest',
          'Playwright',
        ],
        summary:
          "I work on INAPROC, LKPP's national procurement platform. The team maintains 13 Next.js apps and 11 shared packages in a Turborepo monorepo, with code generated from a federated GraphQL schema. I added a checkout check for sanctions on procurement officials and built a workflow for required curation revisions with a change history. I also shipped Pencarian Pintar, which matches products by meaning and ranks them for the buyer's region. I set up about 450 checkout tests across 80 files with Vitest and Testing Library, and added a Playwright recorder for the main checkout flow.",
        galleries: [
          {
            title: "INAPROC.\nIndonesia's national procurement platform.",
            description:
              'National e-procurement catalogue (https://katalog.inaproc.id) where buyers search certified products and sellers submit curation changes.',
            href: 'https://katalog.inaproc.id',
            screenshots: [
              {
                src: '/images/experience/inaproc/inaproc-pencarian-pintar.webp',
                caption:
                  'Catalogue home. Products search with semantic keyword.',
              },
              {
                src: '/images/experience/inaproc/inaproc-smart-search-results.webp',
                caption:
                  'Search results. Filter sidebar, ranked cards, active chips.',
              },
              {
                src: '/images/experience/inaproc/inaproc-curation-history.webp',
                caption:
                  'Curation history. Date grouped log with old to new rows.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    company: 'Synapsis',
    logo: '/images/companies/synapsis.webp',
    accent: '#29B2E6',
    type: 'Full-time',
    duration: '2 yrs 6 mos',
    location: 'Yogyakarta, Indonesia',
    linkedin: 'https://www.linkedin.com/company/synapsis-id/',
    roles: [
      {
        title: 'Mid. Frontend Engineer',
        period: 'Aug 2025 – Aug 2026',
        stack: [
          'Next.js',
          'TanStack Query',
          'Strapi',
          'i18n',
          'Core Web Vitals',
        ],
        summary:
          'I built a publishing workflow so the marketing team could update the Synapsis website on its own. In Strapi, I added a live preview, a Tiptap editor, and CSV and Excel exports. I also added multilingual routing and brought LCP below 2.5 seconds and CLS below 0.1. I reorganized the website around features and migrated the Tyre Operating System from SWR to TanStack Query. I used AI agents with repository rules and MCP tools, which helped me deliver changes 30–50% faster.',
        galleries: [
          {
            title: 'Synapsis.\nOfficial company website.',
            description:
              'Company website (https://synapsis.id) with Strapi-driven campaigns, insight reports and lead capture forms.',
            href: 'https://synapsis.id',
            screenshots: [
              {
                src: '/images/experience/website/synapsis-home-hero-iot.webp',
                caption: 'Home hero. Media background with language switcher.',
              },
              {
                src: '/images/experience/website/synapsis-report-chapter.webp',
                caption: 'Campaign hero. Full bleed media with download CTA.',
              },
              {
                src: '/images/experience/website/synapsis-use-cases.webp',
                caption: 'Use cases. Edge to edge persona card slider.',
              },
              {
                src: '/images/experience/website/synapsis-iot-solutions.webp',
                caption: 'Solutions. Pill tabs with arrow paging.',
              },
              {
                src: '/images/experience/website/synapsis-report-landing.webp',
                caption: 'Video lightbox. Dimmed overlay with embedded player.',
              },
              {
                src: '/images/experience/website/synapsis-integration.webp',
                caption: 'Integrations. Split media cards alternating sides.',
              },
              {
                src: '/images/experience/website/synapsis-insight-reports.webp',
                caption: 'Reports. Cover art cards with download buttons.',
              },
              {
                src: '/images/experience/website/synapsis-mining-page.webp',
                caption: 'Report page. Anchor nav with testimonial grid.',
              },
              {
                src: '/images/experience/website/synapsis-report-testimonials.webp',
                caption: 'Report hero. Split layout with 3D cover.',
              },
              {
                src: '/images/experience/website/synapsis-report-form.webp',
                caption: 'Chapter section. Checklist rows with page preview.',
              },
              {
                src: '/images/experience/website/synapsis-smart-iot-dashboard.webp',
                caption: 'Lead form. Two column fields with selects.',
              },
              {
                src: '/images/experience/website/synapsis-predictive-intelligence.webp',
                caption: 'AI section. Gradient headline over product shot.',
              },
            ],
          },
        ],
      },
      {
        title: 'Frontend Engineer',
        period: 'Mar 2024 – Aug 2025',
        stack: ['Next.js', 'TypeScript', 'ECharts', 'RBAC', 'Figma'],
        summary:
          'I built the Tyre Operating System and Enterprise Asset Registry with designers, analysts, backend engineers, and product managers, following the requirements and Figma designs. For the tyre system, I shipped workflows for tyre changes, pressure and tread checks, daily activity, and reporting with ECharts. I made menus, actions, and cost fields respect user permissions and cut PDF rendering time by 80%. I also built reusable controls and organized both apps by feature, a structure they still use.',
        galleries: [
          {
            title: 'Madhani One.\nMining operation platform.',
            navLabel: 'Tyre Operating System',
            description:
              'Tyre management for mining fleets: condition monitoring, data entry, and reporting.',
            screenshots: [
              {
                src: '/images/experience/tos/tos-dashboard.webp',
                caption: 'Dashboard. Chart cards with filters and export.',
              },
              {
                src: '/images/experience/tos/tos-daily-activity.webp',
                caption:
                  'Daily activity. Grid of realtime-updated tables with actions.',
              },
              {
                src: '/images/experience/tos/tos-pressure-recommendation.webp',
                caption: 'Pressure table. Matrix with a highlighted column.',
              },
              {
                src: '/images/experience/tos/tos-tyre-change-configuration.webp',
                caption:
                  'Tyre change. Axle diagram with drag-and-droppable tyres.',
              },
              {
                src: '/images/experience/tos/tos-tyre-card.webp',
                caption: 'Inventory report. Dynamic PDF, filters, and export.',
              },
              {
                src: '/images/experience/tos/tos-unit-model-setup.webp',
                caption:
                  'Model unit. Form inputs, sortable rows, and live axle diagram.',
              },
              {
                src: '/images/experience/tos/tos-tyre-change.webp',
                caption: 'Tyre change. Hover card with tyre history.',
              },
              {
                src: '/images/experience/tos/tos-pressure-check.webp',
                caption: 'Pressure check. Master detail with inline inputs.',
              },
              {
                src: '/images/experience/tos/tos-tread-depth-check.webp',
                caption: 'Tread depth. Table with expandable rows.',
              },
              {
                src: '/images/experience/tos/tos-tyre-damage-report.webp',
                caption: 'Damage report. Upload grid with caption counters.',
              },
              {
                src: '/images/experience/tos/tos-budget-forecasting.webp',
                caption:
                  'Budget forecast. Expandable version rows with actions.',
              },
            ],
          },
          {
            title: 'Madhani One.\nMining operation platform.',
            navLabel: 'Enterprise Asset Registry',
            description:
              'Asset registry for incoming, in use, transferred, and disposed company assets.',
            screenshots: [
              {
                src: '/images/experience/ear/ear-asset-movement-history.webp',
                caption: 'Movement history. Key value grid of old and new.',
              },
              {
                src: '/images/experience/ear/ear-incoming-asset.webp',
                caption: 'Incoming asset. Sectioned form with an upload zone.',
              },
              {
                src: '/images/experience/ear/ear-asset-detail.webp',
                caption: 'Asset detail. Two column grid in a collapsible card.',
              },
              {
                src: '/images/experience/ear/ear-table-settings.webp',
                caption:
                  'Table settings. Modal with searchable and sortable column toggles.',
              },
              {
                src: '/images/experience/ear/ear-asset-card.webp',
                caption: 'Asset card. Preview modal with QR and download.',
              },
              {
                src: '/images/experience/ear/ear-asset-list.webp',
                caption: 'Asset list. Sortable table with column settings.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    company: 'Widya Wicara',
    logo: '/images/companies/widya-wicara.webp',
    accent: '#275D8E',
    type: 'Full-time',
    duration: '1 yr 1 mo',
    location: 'Yogyakarta, Indonesia',
    linkedin: 'https://www.linkedin.com/company/widya-wicara/',
    roles: [
      {
        title: 'Fullstack Engineer',
        period: 'Jan 2023 – Jan 2024',
        stack: ['NestJS', 'Next.js', 'Clean Architecture', 'Atomic Design'],
        summary:
          'I built two products at Widya Wicara. MediaMaker (https://mediamaker.widyawicara.com) lets people create videos with an AI news anchor. Notulensi (https://notulensi.id) takes meeting notes automatically. I worked on both the NestJS backend and the Next.js frontend, using Clean Architecture and Atomic Design and integrating internal and external services. I also mentored interns and worked directly with the VP of Tech.',
        galleries: [
          {
            title: 'Notulensi.\nAutomatic meeting notes.',
            navLabel: 'Notulensi',
            description:
              'Meeting recorder that joins a call, transcribes every speaker with timestamps, and turns the transcript into a summary and outlook.',
            href: 'https://notulensi.id',
            screenshots: [
              {
                src: '/images/experience/notulensi/notulensi-transcript.webp',
                caption:
                  'Meeting detail. Synchronized speaker transcript with timestamps and audio.',
              },
            ],
          },
          {
            title: 'MediaMaker.\nAI anchor video studio.',
            navLabel: 'MediaMaker',
            description:
              'Canva-like video editor: pick an AI generated news anchor, arrange scene, image and text layers on a canvas, then render a narrated news video with a synthetic voice.',
            screenshots: [
              {
                src: '/images/experience/mediamaker/mediamaker-editor.webp',
                caption:
                  'Editor. Anchor picker, canvas, and multi clip timeline.',
              },
              {
                src: '/images/experience/mediamaker/mediamaker-text-controls.webp',
                caption:
                  'Text controls. Font library, style bar, layer context menu.',
              },
              {
                src: '/images/experience/mediamaker/mediamaker-render.webp',
                caption:
                  'Render. Result preview with a downloadable render list.',
              },
            ],
          },
        ],
      },
    ],
  },
]

function renderTextWithLinks(text: string) {
  const urlRegex = /(https?:\/\/[^\s)]+)/g
  const parts = text.split(urlRegex)

  return parts.map((part, index) => {
    if (urlRegex.test(part)) {
      return (
        <a
          // biome-ignore lint/suspicious/noArrayIndexKey: string part is unique enough
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-link hover:underline font-medium"
        >
          {part}
        </a>
      )
    }
    return part
  })
}

function ProfessionalExperiences() {
  return (
    <section className="p-6 max-w-7xl mx-auto mt-20 sm:mt-24">
      <Reveal>
        <h2
          id="experience"
          className="scroll-m-20 text-4xl sm:text-5xl lg:text-6xl font-semibold mb-10 scroll-mt-24"
        >
          Professional Experiences.
        </h2>
      </Reveal>
      <div className="flex flex-col gap-36 sm:gap-48">
        {PROFESSIONAL_EXPERIENCES.map((exp) => (
          <div key={exp.company} className="flex flex-col gap-8 sm:gap-10">
            {exp.roles.map((role) => (
              <Reveal
                key={`${exp.company}-${role.title}`}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                <div
                  style={{ '--brand': exp.accent } as CSSProperties}
                  className="min-h-40 rounded-xl bg-[color-mix(in_oklab,var(--brand)_12%,transparent)] p-6 dark:bg-[color-mix(in_oklab,var(--brand)_15%,transparent)]"
                >
                  <img
                    src={imageVariant(exp.logo, 96)}
                    srcSet={`${imageVariant(exp.logo, 96)} 96w, ${exp.logo} 512w`}
                    sizes="(min-width: 1024px) 96px, (min-width: 768px) 80px, 64px"
                    alt={exp.company}
                    width={96}
                    height={96}
                    loading="lazy"
                    decoding="async"
                    className="size-16 sm:size-20 lg:size-24 object-contain"
                  />
                  <p className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold font-heading">
                    {role.title}
                  </p>
                  <p className="mt-2 text-base sm:text-lg lg:text-xl font-normal">
                    at {exp.company}
                  </p>
                  <p className="mt-1 text-base text-foreground/80 tabular-nums">
                    {role.period}
                  </p>
                  <a
                    href={exp.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-current px-4 py-2 text-sm font-medium"
                  >
                    See company
                    <ArrowUpRight size={14} />
                  </a>
                </div>
                <div className="min-h-40 rounded-xl bg-neutral-100 p-6 leading-relaxed dark:bg-neutral-900">
                  <h3 className="text-2xl lg:text-3xl font-semibold mb-3">
                    Summary
                  </h3>
                  <p className="wrap-anywhere">
                    {renderTextWithLinks(role.summary)}
                  </p>
                </div>
                {role.galleries?.length ? (
                  <div className="min-h-40 md:col-span-2">
                    {/* Full bleed: the carousel owns the viewport edge, not the
                      section container. */}
                    <div className="relative left-1/2 w-screen -translate-x-1/2">
                      <ScreenshotCarousel
                        galleries={role.galleries}
                        showDescription={false}
                        accent={exp.accent}
                      />
                    </div>
                  </div>
                ) : null}
              </Reveal>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

const SCENERY_LIGHT = '/images/brand/alexandria-golden-harbor.webp'
const SCENERY_DARK = '/images/brand/moonlit-alexandria-harbor.webp'

interface SceneImageProps {
  src: string
  alt: string
  className: string
  eager?: boolean
}

function SceneImage({ src, alt, className, eager }: SceneImageProps) {
  return (
    <img
      src={imageVariant(src, 1280)}
      srcSet={`${imageVariant(src, 640)} 640w, ${imageVariant(src, 1280)} 1280w, ${src} 1672w`}
      sizes="100vw"
      alt={alt}
      width={1672}
      height={941}
      loading={eager ? 'eager' : 'lazy'}
      // The hero is the LCP element: without this the request sits at low
      // priority until Chrome discovers it is in the viewport.
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={className}
    />
  )
}

const EMAIL_HREF =
  'mailto:me@izzuzantyaf.com?subject=Hi%2C%20Let%27s%20Collaborate.&body=Hi%20Izzu%2C%20let%27s%20collaborate%20about...'

function Footer() {
  return (
    <footer className="mt-20 sm:mt-32">
      <div className="border-t border-neutral-100 dark:border-neutral-900/50 pb-10 pt-10 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 id="contact" className="scroll-mt-24 text-3xl font-semibold">
            Contact
          </h2>
          <a
            href={EMAIL_HREF}
            className="mt-3 inline-block min-h-10 content-center text-link font-medium underline underline-offset-4"
          >
            me@izzuzantyaf.com
          </a>
          <div className="flex flex-wrap gap-x-5 text-sm">
            <a
              href="https://linkedin.com/in/izzuzantyaf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center hover:underline"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/izzuzantyaf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center hover:underline"
            >
              GitHub
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="font-extrabold text-sm bg-muted rounded-sm select-none size-8 flex items-center justify-center">
              IF
            </div>
            <span className="text-sm text-muted-foreground">
              Made by{' '}
              <span className="font-semibold text-foreground">
                Izzu Z. Fawwas
              </span>
            </span>
          </div>
          <span className="text-sm text-muted-foreground">
            Humanly crafted.
          </span>
        </div>
      </div>
      {/* Scenery closes the page: the transparent sky of the illustration
          sits on the page background, swapped per theme. */}
      <SceneImage
        src={SCENERY_LIGHT}
        alt="Illustration of golden hour over the harbor of Alexandria, with the lighthouse and ships below."
        className="w-full h-auto select-none dark:hidden"
      />
      <SceneImage
        src={SCENERY_DARK}
        alt="Illustration of moonlit night over the harbor of Alexandria, with the Pharos lighthouse and ships below."
        className="w-full h-auto select-none hidden dark:block"
      />
    </footer>
  )
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  function cycleTheme() {
    if (theme === 'system') {
      setTheme('light')
    } else if (theme === 'light') {
      setTheme('dark')
    } else {
      setTheme('system')
    }
  }

  const tooltipText =
    theme === 'system'
      ? 'Theme: System'
      : theme === 'light'
        ? 'Theme: Light'
        : 'Theme: Dark'

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg bg-muted/80 hover:bg-muted sm:size-12"
      aria-label={tooltipText}
      title={tooltipText}
    >
      {theme === 'light' ? (
        <Sun size={18} />
      ) : theme === 'dark' ? (
        <Moon size={18} />
      ) : (
        <Monitor size={18} />
      )}
    </button>
  )
}

function HomePage() {
  const recentPostsQuery = useQuery(recentPostsQueryOptions())
  const posts = recentPostsQuery.data
  const glassRef = useRef<HTMLElement>(null)
  const heroRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    function update() {
      frame = 0
      const offset = Math.min(window.scrollY, hero.offsetHeight) * 0.25
      hero?.style.setProperty('--hero-parallax', `${offset}px`)
    }
    function onScroll() {
      if (frame) return
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      <div className="sticky top-0 z-10 px-3 pt-3 sm:px-4 sm:pt-4 md:px-6 md:pt-6">
        {/* Dark mode tints black, not white: the hero screenshots behind the
            bar are near-white UI, and a white wash turned the icons invisible. */}
        <header
          ref={glassRef}
          className="liquid-glass flex items-center gap-1 sm:gap-3 justify-between max-w-5xl mx-auto rounded-xl p-2 bg-white/75 dark:bg-black/75 shadow-[0_4px_24px_0_rgba(0,0,0,0.08)]"
        >
          <a
            href="/"
            aria-label="Home"
            className="grid size-10 shrink-0 select-none place-items-center rounded-lg bg-muted/80 text-xl font-extrabold hover:bg-muted sm:size-12 sm:text-2xl"
          >
            IF
          </a>
          <nav
            aria-label="Portfolio"
            className="flex items-center text-xs font-medium sm:gap-1 sm:text-sm"
          >
            <a
              href="#experience"
              className="flex min-h-10 items-center rounded-lg px-1.5 hover:bg-muted/80 sm:px-3"
            >
              Work
            </a>
            <a
              href={posts?.length ? '#posts' : BLOG_POSTS_URL}
              className="flex min-h-10 items-center rounded-lg px-1.5 hover:bg-muted/80 sm:px-3"
            >
              Writing
            </a>
            <a
              href="#contact"
              className="flex min-h-10 items-center rounded-lg px-1.5 hover:bg-muted/80 sm:px-3"
            >
              Contact
            </a>
          </nav>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <ShareButton />
          </div>
        </header>
        <LiquidGlassFilter targetRef={glassRef} />
      </div>

      <main>
        <section
          ref={heroRef}
          className="relative isolate overflow-hidden mt-8 sm:mt-10 lg:mt-14"
        >
          {/* Scenery behind the intro, full bleed and faded into the page at
              the bottom so the proof points start on the page background. */}
          <SceneImage
            src={SCENERY_LIGHT}
            alt=""
            eager
            className="hero-scenery absolute inset-x-0 top-0 -z-10 h-[125%] w-full object-cover object-top select-none dark:hidden"
          />
          <SceneImage
            src={SCENERY_DARK}
            alt=""
            eager
            className="hero-scenery absolute inset-x-0 top-0 -z-10 h-[125%] w-full object-cover object-top select-none hidden dark:block"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-background to-transparent" />
          <div className="mx-auto flex min-h-[clamp(27rem,40vw,38rem)] max-w-7xl flex-col items-center justify-center px-6 pt-10 pb-16 text-center">
            <h1 className="mb-5 text-balance text-[clamp(2.5rem,7vw,6rem)] leading-[1.05] font-extrabold tracking-tight">
              Izzu Z. Fawwas
            </h1>
            {/* The illustration sits directly behind this copy, so a scrim
                sized to the paragraph carries the contrast the backdrop
                cannot. */}
            <div className="rounded-2xl bg-background/65 backdrop-blur-[2px] px-4 py-3 sm:px-6 sm:py-4">
              <p className="text-base sm:text-lg md:text-xl text-foreground/80 max-w-[52ch] mx-auto leading-relaxed">
                I build frontends for people who manage mining fleets, track
                company assets, and buy goods through Indonesia's national
                procurement system.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#experience"
                className="inline-flex min-h-12 items-center rounded-full bg-foreground px-6 font-medium text-background transition-opacity hover:opacity-90"
              >
                See the work
              </a>
              <a
                href={EMAIL_HREF}
                className="inline-flex min-h-12 items-center rounded-full bg-background/75 px-5 font-medium underline underline-offset-4 hover:bg-background"
              >
                Email me
              </a>
            </div>
          </div>
        </section>

        <section
          aria-label="Proof points"
          className="max-w-7xl mx-auto mt-20 sm:mt-24 px-6"
        >
          <Reveal>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
              {PROOF_POINTS.map((point) => (
                <div key={point.label} className="text-center">
                  <dt className="text-5xl sm:text-6xl font-bold tabular-nums leading-none">
                    {point.figure}
                  </dt>
                  <dd className="text-base text-muted-foreground leading-snug mt-3">
                    {point.label}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>

        <RecentPosts posts={posts} />

        <ProfessionalExperiences />
      </main>
      <Footer />
    </>
  )
}
