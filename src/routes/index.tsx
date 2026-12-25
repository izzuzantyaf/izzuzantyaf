import { createFileRoute } from '@tanstack/react-router'
import { ArrowUpRight, Monitor, Moon, Share2, Sun } from 'lucide-react'
import { type CSSProperties, useEffect, useRef } from 'react'
import { RecentPosts } from '../features/blog/components/recent-posts'
import { recentPostsQueryOptions } from '../features/blog/services'
import { LiquidGlassFilter } from '../features/common/components/liquid-glass'
import { Reveal } from '../features/common/components/reveal'
import { ScreenshotCarousel } from '../features/common/components/screenshot-carousel'
import type { ScreenshotSet } from '../features/common/components/screenshot-gallery'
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

const SOCIAL_LINKS = [
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com/in/izzuzantyaf',
    external: true,
    bgColor: '#dbeafe',
    textColor: '#1d4ed8',
    iconPath:
      'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  },
  {
    label: 'Email',
    href: 'mailto:me@izzuzantyaf.com?subject=Hi%2C%20Let%27s%20Collaborate.&body=Hi%20Izzu%2C%20let%27s%20collaborate%20about...',
    external: false,
    bgColor: '#fce7f3',
    textColor: '#be185d',
    iconPath:
      'M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-.805.596-1.468 1.364-1.58L12 10.548l10.636-6.671C23.404 3.989 24 4.652 24 5.457z',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/izzuzantyaf',
    external: true,
    bgColor: '#f3f4f6',
    textColor: '#111827',
    iconPath:
      'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
]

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
          'Works on INAPROC, LKPP\'s national e-procurement platform, inside a Turborepo monorepo of 13 Next.js apps and 11 shared packages on a federated GraphQL layer with schema-driven codegen, and shipped PPK punishment validation at checkout, mandatory curation revision with its change history, and the "Pencarian Pintar" AI search, where queries are matched by embedding similarity and results are ranked against the buyer\'s own region. Bootstrapped unit testing for the buyer checkout scope with Vitest and Testing Library (~450 cases across 80 files) plus a Playwright happy-flow recorder, and keeps codegen, typecheck and lint clean one PR per ticket.',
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
          'Built a self-service workflow the marketing team runs on its own, replacing one-off content requests. Improved and maintained the company website to LCP under 2.5s and CLS under 0.1, added multi-language routing, and built the Strapi plugins the marketing team relies on: live preview before publish, a Tiptap rich text editor, and CSV/Excel export. Migrated the entire TOS codebase from SWR to TanStack Query and moved the website to a feature-oriented architecture, working with AI agents, repository rules and MCPs for 30% to 50% faster deliveries without trading away code quality.',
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
          'Built the Tyre Operating System (TOS) and Enterprise Asset Registry (EAR) web apps to 100% of their specification requirement and Figma design, working daily in Scrum with system analysts, backend engineers, designers and PMs. Delivered the TOS modules end to end, from tyre change, pressure check, tread depth and daily activity to master data and the ECharts reporting suite, along with permission-aware menus, actions and cost fields. Cut PDF render time by 80%, built the reusable Select, SectionTitle, TableActionButton and status-switch modal components, and introduced the feature-oriented architecture both apps still follow.',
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
          'Built Widya Wicara MediaMaker, a Canva-like web app that generates videos with an AI-generated news anchor (https://mediamaker.widyawicara.com), and Widya Wicara Notulensi, which automates meeting note taking (https://notulensi.id). Developed the NestJS backend and Next.js frontend with Clean Architecture and Atomic Design, integrated existing and external services, and mentored interns while working directly with the VP of Tech.',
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
          className="text-primary dark:text-blue-500 hover:underline font-medium"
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
                  {renderTextWithLinks(role.summary)}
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

function Footer() {
  return (
    <footer className="mt-20 sm:mt-32">
      <div className="border-t border-neutral-100 dark:border-neutral-900/50 pb-10 pt-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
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
      className="bg-muted/80 rounded-lg size-12 flex items-center justify-center cursor-pointer"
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
      <div className="p-4 md:px-6 md:pt-6 pb-0 sticky top-0 z-10">
        {/* Dark mode tints black, not white: the hero screenshots behind the
            bar are near-white UI, and a white wash turned the icons invisible. */}
        <header
          ref={glassRef}
          className="liquid-glass flex items-center gap-3 justify-between max-w-5xl mx-auto rounded-xl p-2 bg-white/40 dark:bg-black/35 shadow-[0_4px_24px_0_rgba(0,0,0,0.08)]"
        >
          <a
            href="/"
            className="font-extrabold text-2xl bg-muted/80 rounded-lg select-none size-12 flex items-center justify-center"
          >
            IF
          </a>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() =>
                navigator.share({
                  title: document.title,
                  url: window.location.origin,
                })
              }
              className="bg-muted/80 rounded-lg size-12 flex items-center justify-center cursor-pointer"
              aria-label="Share"
              title="Share"
            >
              <Share2 size={18} />
            </button>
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
          <div className="p-6 max-w-7xl mx-auto flex flex-col items-center text-center">
            <h1 className="scroll-m-20 text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-extralight leading-[1.05] tracking-tight mb-6">
              <span className="font-extrabold">Izzu.</span>{' '}
              <span className="font-normal">Learner.</span>{' '}
              <span className="font-normal">Engineer.</span>
            </h1>
            {/* The illustration sits directly behind this copy, so a scrim
                sized to the paragraph carries the contrast the backdrop
                cannot. */}
            <div className="rounded-2xl bg-background/40 backdrop-blur-[2px] px-6 py-4">
              <p className="text-base sm:text-lg md:text-xl text-foreground/80 max-w-[52ch] mx-auto leading-relaxed">
                I build typed, tested frontends for mining fleets, national
                procurement and asset registries - and keep them working for the
                people who use them daily.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-10">
              <a
                href="mailto:me@izzuzantyaf.com?subject=Hi%2C%20Let%27s%20Collaborate.&body=Hi%20Izzu%2C%20let%27s%20collaborate%20about..."
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-foreground text-background font-medium hover:opacity-90 transition-opacity"
              >
                Email me
              </a>
              <a
                href="#experience"
                className="flex items-center gap-2 px-6 py-3 rounded-full border border-foreground font-medium"
              >
                See the work
              </a>
            </div>

            <ul className="flex flex-wrap justify-center gap-3 mt-8 list-none p-0 m-0">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    {...(link.external
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                    className="flex items-center gap-2 px-4 py-2 rounded-full border border-foreground text-sm font-medium"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d={link.iconPath} />
                    </svg>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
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

        <RecentPosts />

        <ProfessionalExperiences />
        <Footer />
      </main>
    </>
  )
}
