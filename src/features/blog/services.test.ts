import { QueryClient } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RecentPost } from './types'

const FEED: RecentPost[] = [
  {
    slug: 'one',
    title: 'One',
    description: 'First post.',
    pubDate: '2026-01-03T00:00:00.000Z',
    updatedDate: null,
    url: 'https://blog.izzuzantyaf.com/one/',
    image: null,
  },
  {
    slug: 'two',
    title: 'Two',
    description: 'Second post.',
    pubDate: '2026-01-02T00:00:00.000Z',
    updatedDate: null,
    url: 'https://blog.izzuzantyaf.com/two/',
    image: null,
  },
]

const feedMock = vi.hoisted(() => vi.fn())

// Outside the Worker runtime there is no server-function transport, so the
// handler is called directly instead of over RPC.
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => ({ handler: (fn: unknown) => fn }),
}))

vi.mock('cloudflare:workers', () => ({
  env: { BLOG: { fetch: (...args: unknown[]) => feedMock(...args) } },
}))

// The module-level cache lives for the isolate, so each case needs a fresh module.
async function loadOptions() {
  vi.resetModules()
  const { recentPostsQueryOptions } = await import('./services')
  return recentPostsQueryOptions()
}

function stubFeed(result: Response | Error) {
  feedMock.mockImplementation(() =>
    result instanceof Error ? Promise.reject(result) : Promise.resolve(result),
  )
}

beforeEach(() => {
  feedMock.mockReset()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('recentPostsQueryOptions', () => {
  it('returns the feed as served by the blog', async () => {
    stubFeed(Response.json(FEED))

    const posts = await new QueryClient().fetchQuery(await loadOptions())

    expect(posts).toEqual(FEED)
  })

  it('calls the binding once inside the cache window', async () => {
    stubFeed(Response.json(FEED))
    const options = await loadOptions()

    await new QueryClient().fetchQuery(options)
    await new QueryClient().fetchQuery(options)

    expect(feedMock).toHaveBeenCalledTimes(1)
  })

  it('keeps the last good list when the blog fails', async () => {
    vi.useFakeTimers()
    stubFeed(Response.json(FEED))
    const options = await loadOptions()
    await new QueryClient().fetchQuery(options)

    stubFeed(new Error('offline'))
    vi.setSystemTime(Date.now() + 6 * 60_000)

    expect(await new QueryClient().fetchQuery(options)).toEqual(FEED)
  })
})
