import { env } from 'cloudflare:workers'
import { queryOptions } from '@tanstack/react-query'
import { createServerFn } from '@tanstack/react-start'
import type { RecentPost } from './types'

export const BLOG_POSTS_URL = 'https://blog.izzuzantyaf.com/posts'
const BLOG_RECENT_URL = `${BLOG_POSTS_URL}/recent`
// Worker subrequests are not edge-cached, so each isolate keeps its own copy.
const CACHE_TTL = 5 * 60_000

let cache: { at: number; posts: RecentPost[] } | null = null

// Service binding, not a public fetch: the blog is a route inside this zone, so
// a Worker subrequest to blog.izzuzantyaf.com times out (522).
const fetchRecentPosts = createServerFn({ method: 'GET' }).handler(
  async (): Promise<RecentPost[]> => {
    if (cache && Date.now() - cache.at < CACHE_TTL) return cache.posts

    try {
      const response = await env.BLOG.fetch(BLOG_RECENT_URL)
      if (response.ok) {
        const posts = (await response.json()) as RecentPost[]
        cache = { at: Date.now(), posts }
        return posts
      }
    } catch {
      // Blog unreachable: keep serving the last good list.
    }

    return cache?.posts ?? []
  },
)

export function recentPostsQueryOptions() {
  return queryOptions({
    queryKey: ['blog', 'recent'],
    queryFn: () => fetchRecentPosts(),
    staleTime: CACHE_TTL,
  })
}
