export interface PostThumbnail {
  src: string
  srcSet: string
  width: number
  height: number
}

// Mirrors `src/pages/posts/recent.ts` in the blog repo.
export interface RecentPost {
  slug: string
  title: string
  description: string
  pubDate: string
  updatedDate: string | null
  url: string
  image: PostThumbnail | null
}
