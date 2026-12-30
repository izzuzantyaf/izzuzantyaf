import { useQuery } from '@tanstack/react-query'
import { Reveal } from '../../common/components/reveal'
import { recentPostsQueryOptions } from '../services'
import type { RecentPost } from '../types'

// Fixed UTC so a date-only frontmatter never shifts a day per visitor zone.
function formatPostDate(value: string) {
  return new Date(value).toLocaleDateString('en-us', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function PostCard({ post }: { post: RecentPost }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl bg-card">
      {post.image ? (
        <a href={post.url} className="block">
          <img
            src={post.image.src}
            srcSet={post.image.srcSet}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            alt=""
            width={post.image.width}
            height={post.image.height}
            loading="lazy"
            decoding="async"
            className="aspect-video w-full object-cover rounded-xl"
          />
        </a>
      ) : null}
      <div className="flex flex-col gap-2 py-6">
        <h3 className="text-xl font-semibold">
          <a href={post.url} className="hover:text-primary transition-colors">
            {post.title}
          </a>
        </h3>
        <p className="text-sm text-muted-foreground">
          <time dateTime={post.pubDate}>{formatPostDate(post.pubDate)}</time>
        </p>
        <p className="text-muted-foreground">{post.description}</p>
      </div>
    </div>
  )
}

export function RecentPosts() {
  const recentPostsQuery = useQuery(recentPostsQueryOptions())
  const posts = recentPostsQuery.data

  if (!posts?.length) return null

  return (
    <section
      aria-label="Recent posts"
      className="max-w-7xl mx-auto mt-20 sm:mt-24 px-6"
    >
      <Reveal>
        <h2
          id="posts"
          className="scroll-m-20 text-4xl sm:text-5xl lg:text-6xl font-semibold mb-10 scroll-mt-24"
        >
          Recent writings.
        </h2>
      </Reveal>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post, index) => (
          <Reveal key={post.slug} delay={index * 75}>
            <PostCard post={post} />
          </Reveal>
        ))}
      </div>
      <a
        href="https://blog.izzuzantyaf.com/posts"
        className="mt-8 inline-block text-primary font-medium hover:underline"
      >
        Read all posts
      </a>
    </section>
  )
}
