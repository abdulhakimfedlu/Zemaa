import { useState } from 'react'
import { blog, type Post } from '../../data/sections'
import { Section } from '../ui/Section'
import { ArticleDialog } from './ArticleDialog'
import { PostCard } from './PostCard'

export function BlogSection() {
  const [openPost, setOpenPost] = useState<Post | null>(null)

  return (
    <Section id="blog" heading="split" label={blog.label} title={blog.title} description={blog.description}>
      <ul className="grid gap-4 lg:grid-cols-5">
        {blog.posts.map((post, index) => (
          <PostCard
            key={post.title}
            post={post}
            featured={index === 0}
            className={index === 0 ? 'lg:col-span-3 lg:row-span-2' : 'lg:col-span-2'}
            onOpen={() => setOpenPost(post)}
          />
        ))}
      </ul>
      {openPost && <ArticleDialog post={openPost} onClose={() => setOpenPost(null)} />}
    </Section>
  )
}
